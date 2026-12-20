/* Scripted stories. They're fixed and run only in the browser: no real payment, bank or server is involved. */
import { linkBetween, nodeById } from "./system";

export type Tone = "ok" | "again" | "bad";
/** A packet that walks from component to component. Every hop must be a link in system.ts. */
export type Route = { via: string[]; tone?: Tone };
export type Mark = "down" | "promoted" | "up";
export type Step = { title: string; text: string; status: string; tone?: Tone; routes: Route[]; focus?: string[]; marks?: Record<string, Mark> };
export type Simulation = { id: string; name: string; intro: string; steps: Step[] };

const IN = ["mobile", "cdn", "waf", "lb", "gateway"], OUT = [...IN].reverse();

export const simulations: Simulation[] = [
  { id: "pay", name: "Pay ₹500", intro: "Both accounts are with the same bank, so no outside network is needed.", steps: [
    { title: "You tap Pay", text: "The app builds one request and gives it an idempotency key, a unique ID for this payment.", status: "Started", routes: [], focus: ["mobile"] },
    { title: "Through the front door", text: "The request passes the CDN and the firewall. The load balancer picks a healthy server. Payments are never cached.", status: "On its way", routes: [{ via: ["mobile", "cdn", "waf", "lb"] }] },
    { title: "The gateway checks it", text: "Is the format right? Is this client within its limit? Then the gateway knows where to send it.", status: "Accepted", routes: [{ via: ["lb", "gateway", "limiter"] }] },
    { title: "Is it really you?", text: "The token is checked, and so is your right to pay from this account.", status: "Authorised", routes: [{ via: ["gateway", "iam"] }] },
    { title: "The payment begins", text: "Payment Service claims the key in Redis. It’s new, so this isn’t a repeat.", status: "Processing", routes: [{ via: ["gateway", "payment", "redis"] }] },
    { title: "Is there enough money?", text: "Account Service says yes. The balance is checked again inside the next step, in case it changes in between.", status: "Balance OK", routes: [{ via: ["payment", "account"] }] },
    { title: "The money moves", text: "One transaction saves the payment, −₹500, +₹500 and the event to publish. All of it is saved, or none of it.", status: "Saved", routes: [{ via: ["payment", "primary"] }] },
    { title: "The news goes out", text: "Kafka gets a TransactionCompleted event. It was saved with the payment, so a crash can’t lose it (the outbox pattern).", status: "Event published", routes: [{ via: ["payment", "kafka"] }] },
    { title: "Everyone reads it", text: "Fraud, reconciliation and audit each read the same event at their own pace. None of them slows down the payment.", status: "Being checked", routes: [{ via: ["kafka", "fraud"] }, { via: ["kafka", "recon"] }, { via: ["kafka", "audit"] }] },
    { title: "Messages are queued", text: "Notification Service reads the event too, and puts one job for each message on RabbitMQ.", status: "Messages queued", routes: [{ via: ["kafka", "notify", "rabbit"] }] },
    { title: "Your phone buzzes", text: "A worker takes the job and sends the confirmation. If that fails, the job is tried again.", status: "Confirmation sent", routes: [{ via: ["rabbit", "sender"] }] },
    { title: "Paid", text: "The app shows ₹500 paid. In real life this answer leaves right after the money moves. Everything else happens behind it.", status: "Completed", routes: [{ via: ["payment", ...OUT] }] },
  ] },
  { id: "twice", name: "Tap Pay twice", intro: "The network is slow, so you tap again. Will you pay ₹1,000?", steps: [
    { title: "Two taps, one key", text: "The app knows it’s the same payment, so both requests carry the same idempotency key.", status: "2 requests", tone: "again", routes: [], focus: ["mobile"] },
    { title: "Both get in", text: "Each request is valid by itself. Nothing at the front door knows that one is a repeat.", status: "2 accepted", tone: "again", routes: [{ via: IN }, { via: IN, tone: "again" }] },
    { title: "Only one claims the key", text: "Redis lets just one request claim a key. The first one gets it. The second finds it taken.", status: "Duplicate found", tone: "again", routes: [{ via: ["gateway", "payment", "redis"] }, { via: ["gateway", "payment", "redis"], tone: "again" }] },
    { title: "The first one pays", text: "₹500 moves once. The database also refuses a key it has already saved, so it’s safe even if Redis forgets.", status: "Saved once", routes: [{ via: ["payment", "primary"] }] },
    { title: "The second gets the same answer", text: "It doesn’t pay again, and it isn’t an error. It returns the first payment’s result, or “still processing” if that isn’t ready.", status: "Same receipt", tone: "again", routes: [{ via: ["payment", ...OUT], tone: "again" }] },
    { title: "One event, not two", text: "Only the payment that moved money publishes an event. Readers also skip an event they’ve already handled.", status: "1 event", routes: [{ via: ["payment", "kafka"] }] },
    { title: "Why this matters", text: "Networks fail and apps retry. Without a key, every retry could be a new payment. With one, trying again is always safe.", status: "Charged once", routes: [], focus: ["mobile", "payment", "redis"] },
  ] },
  { id: "crash", name: "Crash the database", intro: "The main database stops in the middle of the day.", steps: [
    { title: "A normal payment", text: "The request arrives and passes every check.", status: "Processing", routes: [{ via: [...IN, "payment"] }] },
    { title: "The primary goes down", text: "The write fails. The transaction was never committed, so no money has moved.", status: "Write failed", tone: "bad", routes: [{ via: ["payment", "primary"], tone: "bad" }], marks: { primary: "down" } },
    { title: "Fail safely", text: "Payment Service stops sending writes and says “pending”. If it can’t tell whether a write was saved, it looks up the key later instead of guessing.", status: "Pending", tone: "bad", routes: [{ via: ["payment", ...OUT], tone: "bad" }] },
    { title: "Health checks notice", text: "A failover manager keeps asking the primary if it’s alive. After several missed replies, it counts as down. One slow reply isn’t enough.", status: "Outage confirmed", tone: "bad", routes: [{ via: ["replica", "primary"], tone: "bad" }] },
    { title: "Reading still works", text: "Statements still load from the replica, though they can be a little behind. It’s read-only, so payments stay paused.", status: "Read-only", tone: "again", routes: [{ via: ["account", "replica"] }], marks: { replica: "up" } },
    { title: "Failover, on purpose", text: "A replica doesn’t take over by itself. Here failover is set up: the old primary is locked out first, then the most up-to-date replica is promoted.", status: "Promoting replica", tone: "again", routes: [], focus: ["primary", "replica"], marks: { replica: "promoted" } },
    { title: "Is anything missing?", text: "If copying was asynchronous, the last few commits may be lost. Synchronous copying avoids that, but makes each write slower. Reconciliation looks for gaps.", status: "Checking data", tone: "again", routes: [{ via: ["kafka", "recon", "banks"] }] },
    { title: "The payment is retried", text: "The same key goes to the new primary, so ₹500 moves exactly once.", status: "Saved", routes: [{ via: [...IN, "payment", "replica"] }] },
    { title: "Back to normal", text: "The old primary is rebuilt as a replica before it rejoins. Two primaries at once would be worse than the crash.", status: "Recovered", routes: [{ via: ["payment", ...OUT] }], marks: { primary: "up" } },
  ] },
  { id: "upi", name: "Scan a UPI QR", intro: "The shop banks somewhere else, so this payment has to leave our system.", steps: [
    { title: "You scan and enter your PIN", text: "The QR code holds the shop’s UPI ID. Your PIN is encrypted on the phone, and only your bank can check it.", status: "Started", routes: [], focus: ["mobile"] },
    { title: "Into the system", text: "The request passes the usual checks and reaches Payment Service with its own reference number.", status: "Processing", routes: [{ via: [...IN, "payment"] }] },
    { title: "Off to UPI", text: "Payment Service hands it to UPI, which works out which bank the shop uses.", status: "Sent to UPI", routes: [{ via: ["payment", "upi"] }] },
    { title: "UPI asks for the money", text: "UPI asks your bank to take ₹500. The bank checks the PIN and the balance, then saves the debit.", status: "Debited", routes: [{ via: ["upi", "payment", "primary"] }] },
    { title: "The shop’s bank is asked to add it", text: "UPI tells the shop’s bank to credit ₹500. Your money has left, but the payment isn’t finished yet.", status: "Credit requested", tone: "again", routes: [{ via: ["payment", "upi", "banks"] }] },
    { title: "What if nobody answers?", text: "Nobody guesses. The payment stays pending until UPI confirms what happened. If the credit failed, the ₹500 is returned to you.", status: "Pending", tone: "again", routes: [], focus: ["payment", "upi", "banks"] },
    { title: "Paid", text: "The answer comes back and the app shows that the shop has been paid. The banks settle up with each other later.", status: "Completed", routes: [{ via: ["banks", "upi", "payment", ...OUT] }] },
  ] },
  { id: "card", name: "Pay by card", intro: "You tap your card in a shop. Here, we’re the bank that gave you the card.", steps: [
    { title: "The network asks", text: "The shop’s bank sends the request to the card network, and the network passes it to us.", status: "Request received", routes: [{ via: ["networks", "card"] }] },
    { title: "Is the card all right?", text: "Card Service checks that the card is active, within its limits, and has enough money or credit behind it.", status: "Checking", routes: [{ via: ["card", "primary"] }] },
    { title: "A hold, not a payment", text: "₹500 is set aside so it can’t be spent twice. The shop hasn’t been paid yet.", status: "₹500 on hold", tone: "again", routes: [{ via: ["card", "primary"] }] },
    { title: "Approved", text: "The answer goes back through the network, and the shop’s machine beeps. All of this takes a moment.", status: "Approved", routes: [{ via: ["card", "networks"] }] },
    { title: "Someone is watching", text: "Fraud detection reads the event. The same card used in two far-apart cities within an hour would raise an alert.", status: "Being checked", routes: [{ via: ["card", "kafka", "fraud"] }] },
    { title: "The shop is paid later", text: "The shop’s bank claims the money, often by the next day. A batch job turns the hold into a real debit.", status: "Settled", routes: [{ via: ["rabbit", "settle", "primary"] }] },
  ] },
  { id: "account", name: "Open an account", intro: "A new customer signs up. First, the bank has to know who they are.", steps: [
    { title: "The form arrives", text: "The customer agrees to the checks, then sends a name, an ID and a photo.", status: "Received", routes: [{ via: [...IN, "kyc"] }] },
    { title: "The ID is locked away", text: "Documents are encrypted and kept in object storage, apart from the database.", status: "Stored", routes: [{ via: ["kyc", "objects"] }] },
    { title: "Is this really them?", text: "An eKYC provider confirms the identity. If the match is doubtful, a person reviews it.", status: "Identity confirmed", routes: [{ via: ["kyc", "ekyc"] }] },
    { title: "A look at past credit", text: "Only for a credit card or loan, and only if the customer agrees. A savings account doesn’t need it.", status: "Credit checked", routes: [{ via: ["kyc", "bureaus"] }] },
    { title: "Approved", text: "The result is saved along with how it was decided, because a regulator may ask years later.", status: "Approved", routes: [{ via: ["kyc", "primary"] }] },
    { title: "The right teams hear about it", text: "Audit keeps a record, and Notification Service prepares a welcome message. Both read the same event.", status: "Event published", routes: [{ via: ["kyc", "kafka", "audit"] }, { via: ["kyc", "kafka", "notify"] }] },
    { title: "Welcome", text: "The app shows the new account, ready to use.", status: "Account open", routes: [{ via: ["kyc", ...OUT] }] },
  ] },
  { id: "otp", name: "Guess the OTP", intro: "Someone has a stolen password. Now they need the one-time code.", steps: [
    { title: "One wrong code", text: "The password is right, but the OTP isn’t. The login is refused.", status: "Refused", tone: "again", routes: [{ via: [...IN, "iam"], tone: "again" }] },
    { title: "Then hundreds more", text: "A script tries one code after another. A six-digit OTP has a million possibilities, so it needs a lot of tries.", status: "Under attack", tone: "bad", routes: [{ via: IN, tone: "bad" }, { via: IN, tone: "bad" }, { via: IN, tone: "bad" }] },
    { title: "The counter fills up", text: "Redis counts the tries for this account and device. After a few, the rate limiter says stop.", status: "Limit reached", tone: "again", routes: [{ via: ["gateway", "limiter", "redis"], tone: "again" }] },
    { title: "Stopped at the door", text: "Every new try gets “too many requests” (HTTP 429). It never reaches the login service.", status: "Blocked", tone: "bad", routes: [{ via: OUT, tone: "bad" }] },
    { title: "The code stops working", text: "An OTP expires within minutes, and after a few wrong tries. Now even the right code would fail.", status: "Code cancelled", routes: [{ via: ["iam", "redis"] }] },
    { title: "The real owner is told", text: "An alert is queued as an SMS and an email, and audit keeps a record of the attempt.", status: "Account safe", routes: [{ via: ["iam", "kafka", "notify", "rabbit"] }, { via: ["iam", "kafka", "audit"] }] },
  ] },
  { id: "day", name: "Close the day", intro: "Shops get paid at night, and every rupee has to match.", steps: [
    { title: "The night jobs start", text: "A scheduler puts the day’s jobs in the queue, and a worker picks up each one.", status: "Started", routes: [{ via: ["rabbit", "settle"] }] },
    { title: "Add up each shop", text: "A shop’s sales are totalled, minus refunds and fees, and the amount is saved.", status: "Totalled", routes: [{ via: ["settle", "primary"] }] },
    { title: "One payout", text: "Hundreds of small sales become a single transfer to the shop’s bank.", status: "Paid out", routes: [{ via: ["settle", "banks"] }] },
    { title: "Now compare", text: "Reconciliation fetches the bank’s file and checks it against our own records, line by line.", status: "Comparing", routes: [{ via: ["banks", "recon"] }] },
    { title: "One line doesn’t match", text: "The bank shows a ₹500 refund that our ledger doesn’t have. It’s flagged for a person to check, never quietly changed.", status: "1 mismatch", tone: "bad", routes: [], focus: ["recon", "banks"] },
    { title: "Fixed with a new entry", text: "A saved ledger line is never edited or deleted. A correcting entry is added, so the history stays true.", status: "Corrected", routes: [{ via: ["settle", "primary"] }] },
    { title: "Day closed", text: "The records are archived, ready for the auditors.", status: "Closed", routes: [{ via: ["audit", "objects"] }] },
  ] },
];

export const durationOf = (s: Step) => 2400 + s.text.length * 26;
/** Components and links used by a step. */
export function partsOf(s: Step) {
  const ids = new Set(s.focus ?? []), used = new Set<number>();
  for (const r of s.routes) r.via.forEach((id, i) => { ids.add(id); if (i) used.add(linkBetween(r.via[i - 1], id).index); });
  return { ids, used };
}
/** Marks stay on until a later step changes them. */
export const marksAt = (sim: Simulation, step: number): Record<string, Mark> => Object.assign({}, ...sim.steps.slice(0, step + 1).map((s) => s.marks ?? {}));

if (process.env.NODE_ENV !== "production") {
  for (const sim of simulations) for (const s of sim.steps) {
    for (const id of [...(s.focus ?? []), ...s.routes.flatMap((r) => r.via)]) if (!nodeById[id]) throw new Error(`${sim.id}: unknown component "${id}"`);
    for (const r of s.routes) r.via.forEach((id, i) => { if (i && linkBetween(r.via[i - 1], id).index < 0) throw new Error(`${sim.id}: no link ${r.via[i - 1]} → ${id}`); });
  }
}
