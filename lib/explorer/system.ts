/* The architecture behind the 3D explorer: layers, components and connections.
   To add a service, add a node and its links. Positions, lines and the side panel follow from this file.
   It's a typical design for learning, not any bank's real system. */

export type LinkKind = "sync" | "async" | "event" | "db";
export const kinds: Record<LinkKind, { name: string; hint: string; color: string }> = {
  sync: { name: "API call", hint: "asks and waits for an answer", color: "--lane-1" },
  async: { name: "Queue message", hint: "one job for one worker", color: "--link-async" },
  event: { name: "Event stream", hint: "one fact, many readers", color: "--lane-5" },
  db: { name: "Database", hint: "reads, writes and copies", color: "--lane-3" },
};

export type Shape = "phone" | "browser" | "stack" | "cube" | "shield" | "queue" | "db" | "disc" | "gear";
export type Layer = { id: string; name: string; color: string };
export type Node = {
  id: string; layer: string; name: string; icon: string; shape: Shape;
  /** The official logo, for components that are a real product. Everything else shows its icon. */
  logo?: string;
  what: string; why: string; example: string; tech: string[];
  /** Only for things Mohit has really worked on. */
  mine?: string;
};
export type Link = { from: string; to: string; kind: LinkKind; does: string };

export const layers: Layer[] = [
  { id: "client", name: "Client apps", color: "--layer-1" },
  { id: "traffic", name: "Traffic", color: "--layer-2" },
  { id: "security", name: "Security", color: "--layer-3" },
  { id: "services", name: "Core services", color: "--layer-4" },
  { id: "messaging", name: "Messaging", color: "--layer-5" },
  { id: "data", name: "Data", color: "--layer-6" },
  { id: "workers", name: "Background work", color: "--layer-7" },
  { id: "external", name: "Outside partners", color: "--layer-8" },
];

export const nodes: Node[] = [
  { id: "mobile", layer: "client", name: "Mobile app", icon: "phone", shape: "phone",
    what: "Where most customers check balances and pay.", why: "It creates the idempotency key, a unique ID that makes retrying a payment safe.",
    example: "You tap Pay and the network drops. The app sends the same request again with the same key.", tech: ["React Native", "Kotlin", "Swift"] },
  { id: "web", layer: "client", name: "Web app", icon: "globe", shape: "browser",
    what: "The same bank in a browser, plus portals for bank staff.", why: "Not everyone banks on a phone, and staff need a full screen to do their work.",
    example: "A bank officer blocks a lost card from the admin portal.", tech: ["React", "TypeScript"], mine: "I build the React screens of a bank’s admin portal." },

  { id: "cdn", layer: "traffic", name: "CDN", icon: "cloud", shape: "stack",
    what: "Servers close to the customer that deliver images, scripts and pages quickly.", why: "The app opens faster, and floods of traffic are absorbed before they reach the bank.",
    example: "The app’s files come from a nearby city. Payments pass straight through and are never cached.", tech: ["CloudFront", "Cloudflare", "Akamai"] },
  { id: "lb", layer: "traffic", name: "Load balancer", icon: "split", shape: "stack",
    what: "Shares requests between several copies of the gateway.", why: "If one server fails, the others carry on. It only sends traffic to servers that pass health checks.",
    example: "On salary day it spreads the rush across more servers.", tech: ["AWS ALB", "NGINX", "HAProxy"] },
  { id: "gateway", layer: "traffic", name: "API gateway", icon: "door", shape: "gear",
    what: "The one door into the system. It checks each request and sends it to the right service.", why: "Login checks, limits and logging live in one place instead of in every service.",
    example: "A request to /payments goes to the Payment Service. One with a broken format stops here.", tech: ["Kong", "AWS API Gateway", "Spring Cloud Gateway"] },

  { id: "waf", layer: "security", name: "WAF", icon: "shield", shape: "shield",
    what: "Web application firewall. It inspects web traffic and blocks known attacks.", why: "It stops common attacks at the edge, though the services must still be written securely.",
    example: "A login form filled with SQL code is blocked before it reaches any service.", tech: ["AWS WAF", "Cloudflare WAF", "ModSecurity"], mine: "I test web apps and APIs for the attacks a WAF looks for." },
  { id: "iam", layer: "security", name: "Login and access", icon: "key", shape: "shield",
    what: "Proves who you are, then decides what you’re allowed to do (IAM).", why: "Being logged in isn’t enough. You must also have the right to use that account.",
    example: "You log in with an OTP and get a short-lived token. Each request is checked against it.", tech: ["OAuth 2.0", "JWT", "OTP", "Keycloak"], mine: "I’ve worked on role-based access control (RBAC) in a bank’s admin portal." },
  { id: "limiter", layer: "security", name: "Rate limiter", icon: "gauge", shape: "shield",
    what: "Counts requests and slows down anyone sending too many.", why: "It protects against password and OTP guessing, and keeps one client from using up everything.",
    example: "After several wrong OTPs, the next try has to wait.", tech: ["Redis", "Token bucket"] },

  { id: "user", layer: "services", name: "User service", icon: "user", shape: "cube",
    what: "Keeps profiles, devices and preferences.", why: "Personal details stay in one place, with one owner.",
    example: "You change your phone number, and a new OTP check is needed.", tech: ["Java", "Spring Boot", "C#"] },
  { id: "account", layer: "services", name: "Account service", icon: "wallet", shape: "cube",
    what: "Owns accounts, balances and limits.", why: "One service decides what an account can spend, so the rules are the same everywhere.",
    example: "Before a payment, it checks that the account is active and has enough money.", tech: ["Java", "Spring Boot", "C#"] },
  { id: "payment", layer: "services", name: "Payment service", icon: "rupee", shape: "cube",
    what: "Runs each payment from start to finish and tracks its status.", why: "A payment can fail half way. This service makes sure it ends as paid or not paid, never in between.",
    example: "It picks UPI, IMPS or NEFT for a transfer to another bank, and handles a reply that comes late.", tech: ["Java", "Spring Boot", "Idempotency keys"] },
  { id: "card", layer: "services", name: "Card service", icon: "card", shape: "cube",
    what: "Issues cards, sets limits and blocks lost ones.", why: "Card numbers need strict protection, so this service is kept apart (PCI DSS).",
    example: "You switch off online use for your card, and the next online payment is declined.", tech: ["PCI DSS", "Tokenisation"], mine: "I’ve worked on card management in a bank’s admin portal." },
  { id: "kyc", layer: "services", name: "KYC service", icon: "id", shape: "cube",
    what: "Know your customer: checks that new customers are who they say they are.", why: "The law requires it, and it keeps stolen identities out.",
    example: "A new customer uploads an ID. Clear matches pass, and doubtful ones go to a person.", tech: ["eKYC", "OCR", "Face match"] },
  { id: "notify", layer: "services", name: "Notification service", icon: "bell", shape: "cube",
    what: "Decides who should hear about something, and how.", why: "Other services don’t need to know about SMS, email or push.",
    example: "A payment completes. It picks SMS and push, then queues one job for each.", tech: ["Templates", "User preferences"], mine: "I’ve worked on notification and banner management in a bank’s admin portal." },

  { id: "kafka", layer: "messaging", name: "Apache Kafka", icon: "stream", logo: "/logos/kafka.svg", shape: "queue",
    what: "An event stream: a lasting record of what happened, which many services read at their own pace.", why: "One payment event can feed fraud, audit and reconciliation, and new readers can join later and replay it. RabbitMQ is different: it hands each job to one worker.",
    example: "TransactionCompleted is published once. Four different readers each get it.", tech: ["Topics", "Partitions", "Consumer groups"] },
  { id: "rabbit", layer: "messaging", name: "RabbitMQ / SQS", icon: "queue", logo: "/logos/rabbitmq.svg", shape: "queue",
    what: "A job queue: each message is a task for one worker, and it’s removed once the task is done.", why: "Slow jobs wait in line, and failed ones are retried or set aside. Kafka is different: it keeps events so many readers can share them.",
    example: "“Send this SMS” goes to one worker. If it fails, it goes back in the queue.", tech: ["RabbitMQ", "Amazon SQS", "Dead-letter queue"] },

  { id: "primary", layer: "data", name: "PostgreSQL primary", icon: "db", logo: "/logos/postgresql.svg", shape: "db",
    what: "The main database. Every write goes here, including the ledger.", why: "Money needs transactions: the debit and the credit are saved together, or not at all.",
    example: "₹500 moves as two ledger lines, −500 and +500, in one commit.", tech: ["PostgreSQL", "ACID", "Double-entry ledger"] },
  { id: "replica", layer: "data", name: "Read replica", icon: "copy", logo: "/logos/postgresql.svg", shape: "db",
    what: "A copy of the primary that only answers reads.", why: "It takes the load of statements and history. It can lag a little, and it never becomes the primary by itself: that takes a failover.",
    example: "Last year’s statement is read from here, so payments stay fast.", tech: ["Streaming replication", "Patroni"] },
  { id: "redis", layer: "data", name: "Redis", icon: "zap", logo: "/logos/redis.svg", shape: "db",
    what: "Very fast memory for short-lived data: sessions, caches, rate limits and idempotency keys.", why: "It answers in about a millisecond, but it isn’t the record of truth. The ledger is.",
    example: "It remembers that a payment key was already used, and turns the second tap away.", tech: ["Redis", "Key expiry"], mine: "Redis is part of the stack I use at work." },
  { id: "objects", layer: "data", name: "Object storage", icon: "archive", shape: "stack",
    what: "Holds files such as KYC documents and statements.", why: "Files are large and private, so they’re encrypted and kept out of the database.",
    example: "An ID photo is stored encrypted, and opened only through a short-lived link.", tech: ["Amazon S3", "Encryption", "Retention rules"] },

  { id: "fraud", layer: "workers", name: "Fraud detection", icon: "scan", shape: "gear",
    what: "Looks for unusual patterns across payments.", why: "Some fraud only shows up over time. Real systems also run quick risk checks before the money moves.",
    example: "Five payments from a new device in one minute raise an alert.", tech: ["Rules", "Machine learning", "Stream processing"] },
  { id: "recon", layer: "workers", name: "Reconciliation", icon: "scale", shape: "gear",
    what: "Compares our ledger with the records of banks and payment networks.", why: "Two systems can disagree. This finds the gaps before customers do.",
    example: "The bank’s file has a payment our ledger doesn’t. It’s flagged and fixed.", tech: ["Batch jobs", "Matching rules"] },
  { id: "audit", layer: "workers", name: "Audit and compliance", icon: "scroll", shape: "gear",
    what: "Keeps a record of who did what, and when.", why: "Regulators ask, and so do customers. The record must be hard to change.",
    example: "An officer changes a limit. Their name, the time and both values are kept.", tech: ["Append-only logs", "Retention rules"], mine: "I’ve worked on the audit trail of a bank’s admin portal." },
  { id: "sender", layer: "workers", name: "SMS, email and push", icon: "send", shape: "gear",
    what: "Workers that deliver messages, one job at a time.", why: "A slow SMS provider shouldn’t slow down a payment.",
    example: "An SMS fails, so the worker tries again a little later.", tech: ["Twilio", "Amazon SES", "Firebase (FCM)"] },
  { id: "settle", layer: "workers", name: "Settlement and batch", icon: "calendar", shape: "gear",
    what: "Runs scheduled jobs, such as paying merchants and closing the day.", why: "Many payments are totalled and settled between banks in batches.",
    example: "At night, a shop’s sales are added up and paid out as one amount.", tech: ["Schedulers", "Spring Batch"] },

  { id: "upi", layer: "external", name: "UPI", icon: "qr", shape: "disc",
    what: "India’s instant payment system, run by NPCI.", why: "It moves money between any two banks in seconds, day or night.",
    example: "You scan a shop’s QR code, and the shop’s bank is credited in seconds.", tech: ["NPCI", "UPI PIN"] },
  { id: "imps", layer: "external", name: "IMPS", icon: "timer", shape: "disc",
    what: "Instant bank transfers, also run by NPCI.", why: "It works at any hour, using an account number and IFSC code.",
    example: "You send rent on a Sunday night, and it arrives at once.", tech: ["NPCI", "IFSC"] },
  { id: "neft", layer: "external", name: "NEFT", icon: "layers", shape: "disc",
    what: "Bank transfers run by the Reserve Bank of India, settled in half-hourly batches.", why: "It suits transfers that don’t need to be instant.",
    example: "A company pays its suppliers, and the money arrives with the next batch.", tech: ["RBI", "Batch settlement"] },
  { id: "banks", layer: "external", name: "Partner banks", icon: "bank", shape: "disc",
    what: "The banks on the other side of a payment, or behind a fintech app.", why: "Many fintech companies aren’t banks, so a licensed bank holds the money.",
    example: "A wallet app keeps its customers’ money with a partner bank.", tech: ["Bank APIs", "Settlement files"] },
  { id: "networks", layer: "external", name: "Card networks", icon: "card", shape: "disc",
    what: "Visa, Mastercard and RuPay. They connect the shop’s bank with the card’s bank.", why: "Without them, every bank would need a link to every other bank.",
    example: "You tap your card. The network asks your bank, and the answer returns in a moment.", tech: ["ISO 8583", "3-D Secure"] },
  { id: "ekyc", layer: "external", name: "eKYC providers", icon: "check", shape: "disc",
    what: "Trusted sources that confirm someone’s identity.", why: "They’re quicker and more reliable than checking papers by hand.",
    example: "A customer agrees to share their details, and the provider confirms them.", tech: ["Aadhaar eKYC", "DigiLocker"] },
  { id: "bureaus", layer: "external", name: "Credit bureaus", icon: "chart", shape: "disc",
    what: "Companies that keep records of how people repay loans.", why: "A lender needs to know the risk before lending.",
    example: "You apply for a credit card, and your credit score helps decide the limit.", tech: ["CIBIL", "Experian", "Equifax"] },
];

export const links: Link[] = [
  { from: "mobile", to: "cdn", kind: "sync", does: "sends every request over HTTPS" },
  { from: "web", to: "cdn", kind: "sync", does: "sends every request over HTTPS" },
  { from: "cdn", to: "waf", kind: "sync", does: "passes requests on for inspection" },
  { from: "waf", to: "lb", kind: "sync", does: "lets clean traffic through" },
  { from: "lb", to: "gateway", kind: "sync", does: "picks a healthy gateway" },
  { from: "gateway", to: "limiter", kind: "sync", does: "asks if this client is within its limit" },
  { from: "gateway", to: "iam", kind: "sync", does: "checks the token and permissions" },
  { from: "limiter", to: "redis", kind: "db", does: "counts requests" },
  { from: "iam", to: "redis", kind: "db", does: "stores sessions" },
  { from: "gateway", to: "user", kind: "sync", does: "routes profile requests" },
  { from: "gateway", to: "account", kind: "sync", does: "routes balance requests" },
  { from: "gateway", to: "payment", kind: "sync", does: "routes payments" },
  { from: "gateway", to: "card", kind: "sync", does: "routes card requests" },
  { from: "gateway", to: "kyc", kind: "sync", does: "routes new sign-ups" },
  { from: "payment", to: "account", kind: "sync", does: "asks if the account can pay" },
  { from: "payment", to: "redis", kind: "db", does: "claims the idempotency key" },
  { from: "payment", to: "primary", kind: "db", does: "writes the payment and ledger entries" },
  { from: "payment", to: "replica", kind: "db", does: "reads payment history" },
  { from: "account", to: "primary", kind: "db", does: "updates accounts and limits" },
  { from: "account", to: "replica", kind: "db", does: "reads statements" },
  { from: "user", to: "primary", kind: "db", does: "saves profiles" },
  { from: "card", to: "primary", kind: "db", does: "saves cards and limits" },
  { from: "kyc", to: "primary", kind: "db", does: "saves the result of each check" },
  { from: "kyc", to: "objects", kind: "db", does: "stores ID documents" },
  { from: "primary", to: "replica", kind: "db", does: "copies every change" },
  { from: "payment", to: "kafka", kind: "event", does: "publishes TransactionCompleted" },
  { from: "card", to: "kafka", kind: "event", does: "publishes card events" },
  { from: "kyc", to: "kafka", kind: "event", does: "publishes CustomerVerified" },
  { from: "iam", to: "kafka", kind: "event", does: "publishes login alerts" },
  { from: "kafka", to: "fraud", kind: "event", does: "feeds events" },
  { from: "kafka", to: "recon", kind: "event", does: "feeds events" },
  { from: "kafka", to: "audit", kind: "event", does: "feeds events" },
  { from: "kafka", to: "notify", kind: "event", does: "feeds events" },
  { from: "notify", to: "rabbit", kind: "async", does: "queues one job for each message" },
  { from: "rabbit", to: "sender", kind: "async", does: "hands each job to one worker" },
  { from: "rabbit", to: "settle", kind: "async", does: "hands out settlement jobs" },
  { from: "audit", to: "objects", kind: "db", does: "archives old records" },
  { from: "settle", to: "primary", kind: "db", does: "records each settlement" },
  { from: "payment", to: "upi", kind: "sync", does: "sends UPI payments" },
  { from: "payment", to: "imps", kind: "sync", does: "sends instant transfers" },
  { from: "payment", to: "neft", kind: "sync", does: "sends batch transfers" },
  { from: "upi", to: "banks", kind: "sync", does: "asks each bank to debit or credit" },
  { from: "imps", to: "banks", kind: "sync", does: "credits the other bank at once" },
  { from: "neft", to: "banks", kind: "sync", does: "credits the other bank in batches" },
  { from: "recon", to: "banks", kind: "sync", does: "fetches the bank’s records" },
  { from: "settle", to: "banks", kind: "sync", does: "pays out merchants" },
  { from: "card", to: "networks", kind: "sync", does: "approves card payments" },
  { from: "kyc", to: "ekyc", kind: "sync", does: "confirms an identity" },
  { from: "kyc", to: "bureaus", kind: "sync", does: "asks for a credit report" },
];

export const nodeById: Record<string, Node> = Object.fromEntries(nodes.map((n) => [n.id, n]));
export const layerById: Record<string, Layer> = Object.fromEntries(layers.map((l) => [l.id, l]));
export const linksOf = (id: string) => links.filter((l) => l.from === id || l.to === id);
/** The link between two neighbours, in either direction. */
export function linkBetween(a: string, b: string) {
  const forward = links.findIndex((l) => l.from === a && l.to === b);
  return forward >= 0 ? { index: forward, reverse: false } : { index: links.findIndex((l) => l.from === b && l.to === a), reverse: true };
}
