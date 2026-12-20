/* The quiz's question bank. Each round draws ROUND questions at random and shuffles their options.
   A question is: text, right answer, wrong answers, why, and sometimes a piece of code. Add more anywhere. */

export const topics = [
  { id: "dsa", name: "DSA" },
  { id: "os", name: "Operating systems" },
  { id: "dbms", name: "DBMS" },
  { id: "cn", name: "Computer networks" },
  { id: "frontend", name: "Frontend" },
  { id: "backend", name: "Backend" },
] as const;
export type Topic = (typeof topics)[number]["id"];
type Entry = [q: string, right: string, wrong: string[], why: string, code?: string];
export type Question = { id: string; q: string; code?: string; options: string[]; answer: number; why: string };
export const ROUND = 10;

export const bank: Record<Topic, Entry[]> = {
  dsa: [
    ["How long does it take to build a heap from n unsorted items, working bottom up?", "O(n)", ["O(n log n)", "O(log n)", "O(n²)"], "Most nodes sit near the bottom, so they barely move."],
    ["What can make Dijkstra’s algorithm give a wrong answer?", "Negative edge weights", ["Cycles in the graph", "Nodes it can’t reach", "Two equal paths"], "Once it settles a node, it never looks at it again."],
    ["Which sort is stable and still O(n log n) in the worst case?", "Merge sort", ["Quick sort", "Heap sort", "Insertion sort"], "Quick sort can hit O(n²), and heap sort isn’t stable."],
    ["What does T(n) = 2T(n/2) + n² solve to?", "O(n²)", ["O(n² log n)", "O(n log n)", "O(n³)"], "The work halves at every level, so the top level dominates."],
    ["How do you find a cycle in a linked list using O(1) extra space?", "Slow and fast pointers", ["A hash set of visited nodes", "Recursion with a visited list", "Sorting the nodes"], "If there’s a loop, the fast one catches the slow one."],
    ["You insert n already sorted keys into a plain binary search tree. How long does it take in total?", "O(n²)", ["O(n log n)", "O(n)", "O(log n)"], "The tree becomes one long line, and each insert walks all of it."],
    ["Which pair of traversals can always rebuild a binary tree with unique values?", "Inorder and preorder", ["Preorder and postorder", "Preorder and level order", "Postorder and level order"], "Without inorder, you can’t tell a left child from a right one."],
    ["What’s the fastest standard way to get the length of the longest increasing subsequence?", "O(n log n)", ["O(n²)", "O(n)", "O(2ⁿ)"], "Keep the smallest tail for each length and binary search it."],
    ["Union-find with path compression and union by rank: what does each operation cost, on average over many?", "Almost constant", ["O(log n)", "O(√n)", "O(n)"], "It’s the inverse Ackermann function, under 5 for any real input."],
    ["You need the maximum of every window of size k in O(n). Which structure fits best?", "A deque", ["A stack", "A min-heap", "A hash map"], "Drop smaller values from the back and old ones from the front."],
    ["Which algorithm finds the k-th largest item of an unsorted array in O(n) on average?", "Quickselect", ["Heap sort", "Binary search", "Merge sort"], "It partitions like quick sort, but follows only one side."],
    ["Edge weights are only 0 or 1. What does the fastest simple shortest-path search use?", "A deque", ["A plain queue", "A stack", "A Fibonacci heap"], "Weight 0 goes to the front, weight 1 to the back. No heap needed."],
    ["A hash table chains collisions in linked lists. What’s the worst case for a lookup?", "O(n)", ["O(1)", "O(log n)", "O(n log n)"], "Every key could land in the same bucket."],
    ["How long does KMP take to find a pattern of length m in a text of length n?", "O(n + m)", ["O(n × m)", "O(n log m)", "O(m²)"], "It never moves backwards in the text."],
    ["Greedy fails on which of these?", "0/1 knapsack", ["Fractional knapsack", "Activity selection", "Huffman coding"], "When you can’t split items, the best ratio can waste space."],
    ["What’s the time complexity of this loop?", "O(n)", ["O(n log n)", "O(log² n)", "O(n²)"], "1 + 2 + 4 + … adds up to less than 2n.", "for (let i = 1; i < n; i *= 2)\n  for (let j = 0; j < i; j++)\n    work();"],
  ],
  os: [
    ["Which of these is NOT needed for a deadlock?", "Preemption", ["Mutual exclusion", "Hold and wait", "Circular wait"], "It’s the opposite: deadlock needs resources that can’t be taken away."],
    ["What does each thread of a process keep for itself?", "Its stack", ["The heap", "Open files", "Global variables"], "Threads share almost everything except the stack and registers."],
    ["With which page replacement policy can more frames cause more page faults?", "FIFO", ["LRU", "Optimal", "All of them"], "That’s Belady’s anomaly. LRU and Optimal never show it."],
    ["You add more processes. CPU use falls and the disk never rests. What’s happening?", "Thrashing", ["Starvation", "A deadlock", "A race condition"], "The system spends its time swapping pages instead of working."],
    ["What stops low-priority processes from waiting forever?", "Ageing", ["Paging", "Spooling", "Swapping"], "The longer a process waits, the higher its priority gets."],
    ["What does the TLB cache?", "Page-to-frame translations", ["Recently read files", "Decoded instructions", "Process states"], "Without it, every memory access would first read the page table."],
    ["All jobs arrive together. Which scheduling gives the lowest average waiting time?", "Shortest job first", ["First come, first served", "Round robin", "Longest job first"], "A short job at the front delays everyone else the least."],
    ["A high-priority task waits for a lock held by a low one, while a medium one keeps running. What fixes it?", "Priority inheritance", ["Round robin", "A longer time slice", "A spinlock"], "The lock holder borrows the high priority until it lets go."],
    ["How many processes exist after this runs, counting the first one?", "8", ["3", "4", "6"], "Each fork doubles them: 2, 4, 8.", "fork();\nfork();\nfork();"],
    ["How does Linux avoid copying all of a process’s memory during fork()?", "Copy-on-write", ["Compaction", "Swapping", "Segmentation"], "Pages are shared until one side changes them."],
    ["Which one should be released only by the thread that took it?", "A mutex", ["A binary semaphore", "A counting semaphore", "A condition variable"], "A mutex has an owner. A semaphore can be signalled by anyone."],
    ["Which technique removes external fragmentation?", "Paging", ["Segmentation", "Best fit", "First fit"], "Any free frame will do. You only waste part of the last page."],
    ["32-bit addresses, 4 KB pages, a single-level page table. How many entries?", "2²⁰", ["2¹⁰", "2¹²", "2³²"], "4 KB uses 12 bits for the offset, leaving 20 for the page."],
    ["When does a spinlock beat a lock that sleeps?", "Very short waits on several cores", ["Long waits on one core", "While waiting for the disk", "Whenever there are many threads"], "Sleeping and waking can cost more than a tiny wait."],
    ["What is a zombie process?", "Finished, but its parent hasn’t read its exit status", ["Still running after its parent ended", "Stuck waiting for the disk", "Using all of the CPU"], "Only its entry in the process table is left."],
    ["Round robin with a huge time slice behaves like what?", "First come, first served", ["Shortest job first", "Priority scheduling", "A multilevel queue"], "Every job finishes before its slice runs out."],
  ],
  dbms: [
    ["There’s an index on (city, age). Which filter can’t use it well?", "age = 30", ["city = 'Pune'", "city = 'Pune' AND age = 30", "city = 'Pune' AND age > 30"], "It’s sorted by city first, so you need the leftmost column."],
    ["In the SQL standard, which is the only isolation level that rules out phantom reads?", "Serializable", ["Repeatable read", "Read committed", "Read uncommitted"], "Some databases go further than the standard at lower levels."],
    ["You read the same row twice in one transaction and get different values. What’s that called?", "A non-repeatable read", ["A dirty read", "A phantom read", "A lost update"], "Someone committed a change in between. A phantom is a new row."],
    ["What does BCNF ask of every non-trivial dependency X → Y?", "X is a superkey", ["Y is a primary key", "X is a single column", "Y is never null"], "3NF is a bit softer: Y may also be part of a key."],
    ["Why do databases index with B+ trees instead of binary trees?", "Fewer disk reads", ["Lookups become O(1)", "They never rebalance", "They need no extra space"], "Each node holds hundreds of keys, so the tree stays very short."],
    ["The subquery returns a NULL among its values. What does this return?", "No rows", ["All rows", "Only rows where id is null", "An error"], "Comparing with NULL is unknown, so nothing passes. Use NOT EXISTS.", "SELECT * FROM users\nWHERE id NOT IN (SELECT user_id FROM orders);"],
    ["Which of these is logically evaluated first?", "WHERE", ["HAVING", "SELECT", "ORDER BY"], "That’s why WHERE can’t see an alias made in SELECT."],
    ["What’s the rule behind write-ahead logging?", "The log reaches the disk before the data page", ["The data page reaches the disk before the log", "Both must be written at once", "The log is written only after a crash"], "After a crash, the log is enough to redo or undo the work."],
    ["What does two-phase locking guarantee?", "Serialisable schedules", ["No deadlocks", "No waiting", "No starvation"], "Transactions can still deadlock while they collect locks."],
    ["The network splits a distributed database in two. What does it have to choose between?", "Consistency and availability", ["Latency and durability", "Reads and writes", "Indexes and joins"], "That’s CAP: answer with maybe old data, or refuse to answer."],
    ["A table has 5 rows, and 2 have a NULL email. What does SELECT COUNT(email) return?", "3", ["5", "2", "NULL"], "COUNT(column) skips nulls. COUNT(*) counts every row."],
    ["How many clustered indexes can one table have?", "One", ["One for each column", "Two", "No limit"], "The rows themselves can only be stored in one order."],
    ["The key is (student_id, course_id), and the table also stores student_name. Which normal form breaks first?", "2NF", ["1NF", "3NF", "BCNF"], "The name depends on only half of the key."],
    ["Scores are 100, 90, 90 and 80. What does DENSE_RANK() give the 80?", "3", ["4", "2", "1"], "RANK() would give 4. DENSE_RANK() leaves no gaps."],
    ["How does optimistic locking usually notice a conflict?", "A version number has changed", ["The row is locked", "The table is locked", "A timeout runs out"], "It locks nothing up front, then checks just before saving."],
    ["Code loads 100 orders, then runs one more query per order to get its customer. What’s this called?", "The N+1 problem", ["A phantom read", "A cartesian product", "A deadlock"], "That’s 101 queries where a join needs one."],
  ],
  cn: [
    ["Which state does the side that closes a TCP connection first wait in?", "TIME_WAIT", ["CLOSE_WAIT", "LAST_ACK", "SYN_SENT"], "It stays a while in case the last ACK or old packets turn up."],
    ["How many usable hosts does a /26 network have?", "62", ["64", "30", "126"], "6 host bits give 64, minus the network and broadcast addresses."],
    ["What does a SYN flood try to use up?", "Half-open connection slots", ["The routing table", "The DNS cache", "The ARP table"], "The server keeps waiting for a final ACK that never comes."],
    ["When does an ordinary DNS lookup switch from UDP to TCP?", "The answer is too big", ["The name doesn’t exist", "The answer is cached", "The site uses HTTPS"], "The server marks the reply as truncated, and the client asks again."],
    ["What does HTTP/3 run on?", "QUIC, over UDP", ["TCP", "TLS over TCP", "Plain IP"], "QUIC handles reliability and encryption by itself."],
    ["What does TCP’s receive window protect?", "The receiver", ["The network", "The sender", "The routers"], "That’s flow control. Congestion control protects the network."],
    ["In classic TCP, what happens to the congestion window after a timeout?", "It drops to one segment", ["It halves", "It stays the same", "It doubles"], "A timeout is a bad sign, so it goes back to slow start."],
    ["192.168.1.10/24 sends a packet to 8.8.8.8. Whose MAC address is on the frame as it leaves?", "The default gateway’s", ["8.8.8.8’s", "The DNS server’s", "The broadcast address"], "MAC addresses only matter on the local link."],
    ["The user is logged in, but isn’t allowed to see the page. Which status fits?", "403", ["401", "404", "407"], "401 means we don’t know who you are. 403 means we do, and no."],
    ["What does traceroute rely on?", "Packets running out of TTL", ["ARP replies", "DNS records", "TCP resets"], "Each router that drops one sends back a message, revealing itself."],
    ["How many round trips does a new TLS 1.3 handshake need before the client can send data?", "One", ["Two", "Three", "Four"], "TLS 1.2 needed two. That’s on top of TCP’s own handshake."],
    ["Which protocol picks routes between internet providers?", "BGP", ["OSPF", "RIP", "ARP"], "OSPF and RIP work inside one network."],
    ["HTTP/2 sends many streams over one TCP connection. What can still hold them all up?", "One lost packet", ["A large header", "A slow stylesheet", "A 404 response"], "TCP delivers in order, so every stream waits. HTTP/3 fixes this."],
    ["Window of 64 KB, round trip of 100 ms. What’s the most one TCP connection can carry?", "About 5 Mbps", ["About 64 Mbps", "About 640 Mbps", "About 0.5 Mbps"], "One window per round trip: 64 KB × 8 ÷ 0.1 s."],
    ["What do three duplicate ACKs trigger?", "Fast retransmit", ["A connection reset", "A new handshake", "A DNS lookup"], "Later packets arrived, so one was probably lost. No need to wait."],
    ["Many devices share one public IP through NAT. How does the router tell replies apart?", "By port number", ["By MAC address", "By TTL", "By host name"], "Each connection gets its own port in the router’s table."],
  ],
  frontend: [
    ["What does this print?", "1 4 3 2", ["1 4 2 3", "1 2 3 4", "1 3 4 2"], "Promises are microtasks, so they run before any timer.", "console.log(1);\nsetTimeout(() => console.log(2));\nPromise.resolve().then(() => console.log(3));\nconsole.log(4);"],
    ["What does this print?", "3 3 3", ["0 1 2", "0 0 0", "2 2 2"], "var gives all three callbacks the same i. With let, you’d get 0 1 2.", "for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}"],
    ["What does this return?", "[1, 10, 9]", ["[1, 9, 10]", "[10, 9, 1]", "[9, 10, 1]"], "Without a compare function, sort() compares items as text.", "[10, 9, 1].sort()"],
    ["Which property is the cheapest to animate?", "transform", ["width", "top", "margin"], "The others make the browser work out the layout again."],
    ["Why is the array index a poor React key when a list can be reordered?", "State sticks to the wrong item", ["React throws an error", "Keys must be text", "Every item renders twice"], "The key says who’s who, and the index only says where."],
    ["count is 0 and the button is clicked once. What’s count afterwards?", "1", ["3", "0", "2"], "All three lines see the same 0. Use setCount(c => c + 1).", "onClick={() => {\n  setCount(count + 1);\n  setCount(count + 1);\n  setCount(count + 1);\n}}"],
    ["This keeps logging 0, even as count changes. Why?", "The closure kept the first count", ["Intervals can’t read state", "Effects run before rendering", "React paused the interval"], "With [] the effect runs once, and only ever sees that render.", "useEffect(() => {\n  const id = setInterval(() => console.log(count), 1000);\n  return () => clearInterval(id);\n}, []);"],
    ["Which selector wins?", "#nav a", [".menu .item a:hover", "nav ul li a", ".menu .item .link"], "One ID beats any number of classes."],
    ["An image loads late and pushes the text down. Which Core Web Vital suffers?", "CLS", ["LCP", "INP", "None of them"], "It’s layout shift. Give the image a width and height."],
    ["Which tag downloads in parallel and runs in order, once the HTML is parsed?", "<script defer>", ["<script async>", "<script>", "<link rel=\"preload\">"], "async runs as soon as it arrives, in any order."],
    ["Which cookie setting stops JavaScript from reading it?", "HttpOnly", ["Secure", "SameSite=Strict", "Path=/"], "It limits the damage if an attacker gets a script onto your page."],
    ["position: sticky isn’t sticking. What’s a likely cause?", "A parent has overflow: hidden", ["A parent uses flexbox", "The element has no z-index", "The page has no header"], "It sticks inside the nearest scrolling box, and that one never scrolls."],
    ["What is user.address.city at the end?", "\"Pune\"", ["\"Nashik\"", "undefined", "It throws an error"], "freeze is shallow, so nested objects can still change.", "const user = Object.freeze({\n  address: { city: \"Nashik\" },\n});\nuser.address.city = \"Pune\";"],
    ["You want to search only after the user stops typing for 300 ms. What’s that called?", "Debouncing", ["Throttling", "Memoising", "Lazy loading"], "Throttling would still fire now and then while they type."],
    ["What causes a hydration mismatch?", "Server and browser render different HTML", ["The bundle is too large", "An API call fails", "A stylesheet loads late"], "Dates, random values and window checks are the usual suspects."],
    ["Row is wrapped in React.memo, but still renders every time its parent does. Why?", "onPick is a new function each time", ["memo only works on classes", "memo ignores text props", "Lists can’t be memoised"], "memo compares props by reference. useCallback keeps it the same.", "<Row name={name} onPick={() => pick(id)} />"],
  ],
  backend: [
    ["Which HTTP method isn’t idempotent by definition?", "POST", ["PUT", "DELETE", "GET"], "Sending it twice may create two things. Hence idempotency keys."],
    ["A popular cache key expires and thousands of requests hit the database together. What’s this called?", "A cache stampede", ["Cache poisoning", "A cold start", "Write-behind"], "Let one request rebuild it, or spread out the expiry times."],
    ["A service you call keeps failing. Which pattern stops calling it for a while?", "Circuit breaker", ["Saga", "Sidecar", "Load balancer"], "It fails fast, then lets a test request through later."],
    ["What’s a good way to store passwords?", "Argon2 with a salt", ["SHA-256 with a salt", "AES encryption", "Base64"], "It’s slow on purpose. SHA-256 is fast, which helps attackers."],
    ["What can someone do with a normal signed JWT they’ve got hold of?", "Read what’s inside", ["Change the user ID in it", "Extend its expiry", "Nothing without the key"], "It’s signed, not encrypted. Never put secrets in it."],
    ["Where does Kafka guarantee the order of messages?", "Inside one partition", ["Across a topic", "Across a consumer group", "Across the cluster"], "Use the account ID as the key to keep one account’s events in order."],
    ["How do you save to the database and publish an event without losing either?", "The outbox pattern", ["Publish first, then save", "Save first, then publish", "Call both at the same time"], "The event is saved in the same transaction, then sent from there."],
    ["What’s the proper defence against SQL injection?", "Parameterised queries", ["Escaping quotes by hand", "Hiding error messages", "Checking input in the browser"], "The input is sent as data, so it never becomes part of the SQL."],
    ["OFFSET 100000 makes deep pages slow. What’s better?", "Keyset (cursor) paging", ["A larger page size", "SELECT DISTINCT", "Caching the first page"], "Jump straight to “after this ID” instead of counting past rows."],
    ["Keys are placed with hash(key) % servers, and adding a server moves nearly all of them. What helps?", "Consistent hashing", ["A stronger hash", "Sticky sessions", "A bigger cache"], "Then only about one key in N has to move."],
    ["Which of these blocks Node’s event loop?", "A long loop in JavaScript", ["Awaiting a database query", "A 10-second setTimeout", "Awaiting fetch()"], "Waiting is cheap. Computing on the main thread isn’t."],
    ["How should clients retry when a service is struggling?", "Wait longer each time, with some randomness", ["Retry at once, up to 10 times", "Retry every second until it works", "Open more connections"], "Without the randomness, everyone comes back at the same moment."],
    ["Which status tells a client it’s sending too many requests?", "429", ["503", "403", "408"], "A Retry-After header can say how long to wait."],
    ["One order touches three services, each with its own database. How do you undo it if step three fails?", "A saga with compensating steps", ["One database transaction", "A read replica", "A longer timeout"], "Each step has a matching undo, such as a refund."],
    ["You change /orders/123 to /orders/124 and see someone else’s order. What’s the flaw?", "Broken access control", ["Cross-site scripting", "SQL injection", "CSRF"], "It’s called IDOR. The server must check who owns the order."],
    ["Requests can land on any server. Where should sessions live?", "A shared store such as Redis", ["Each server’s memory", "A global variable", "The server’s local disk"], "Otherwise you’re logged out whenever you land on another server."],
  ],
};

function shuffle<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** A fresh round. Questions that haven't come up yet go first, so a second try isn't a repeat of the first. */
export function draw(topic: Topic | "mix", seen: ReadonlySet<string>): Question[] {
  const from = topic === "mix" ? topics.map((t) => t.id) : [topic];
  const all = shuffle(from.flatMap((t) => bank[t].map((entry, i) => ({ id: `${t}-${i}`, entry }))));
  const fresh = all.filter((x) => !seen.has(x.id)), old = all.filter((x) => seen.has(x.id));
  return shuffle([...fresh, ...old].slice(0, ROUND)).map(({ id, entry: [q, right, wrong, why, code] }) => {
    const options = shuffle([right, ...wrong]);
    return { id, q, code, options, answer: options.indexOf(right), why };
  });
}
