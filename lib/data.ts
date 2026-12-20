/* Everything the site says lives here. Edit this file to update the content. */

export const EMAIL = "mohitpanjikar21@gmail.com";

export const links = {
  linkedin: "https://linkedin.com/in/mohitpanjikar/",
  github: "https://github.com/Mohitpanjikar",
  youtube: "https://www.youtube.com/@panjikarmohit",
  instagram: "https://www.instagram.com/mohitxdecoded/",
  telegram: "https://t.me/getyour_first_job",
  topmate: "https://topmate.io/mohit_panjikar",
};

export const jobs = [
  {
    company: "Winjit Technologies",
    role: "Software Developer",
    type: "Full-time",
    dates: "Feb 2026 to present",
    place: "Nashik, on-site",
    summary:
      "I build and improve the City Union Bank Admin Portal, and I’ve worked on 20+ of its banking modules and features. I also delivered its co-browsing end to end, so bank staff can help a customer securely in real time, and I run security testing on banking apps.",
    points: [
      "Worked on RBAC, Audit Trail, Card Management, KFS, MITC, FAQ, Notification and Banner Management.",
      "Delivered co-browsing with secure session management and role-based access control.",
      "Carried out VAPT on web, mobile (Android and iOS), API and enterprise banking applications, and wrote detailed reports with clear fixes.",
      "Found and fixed production defects, improved application performance, and supported functional testing, UAT and production deployments.",
      "Worked with development, QA and business teams to ship secure, scalable FinTech software.",
    ],
    logo: { src: "/logos/winjit.svg", w: 88, h: 41 },
    tools: [
      { name: "React.js", hint: "User interface library", logo: "/logos/react.svg" },
      { name: "C#", hint: "Programming language", logo: "/logos/csharp.svg" },
      { name: "Oracle", hint: "Relational database", logo: "/logos/oracle.svg" },
      { name: "Redis", hint: "In-memory data store", logo: "/logos/redis.svg" },
      { name: "Git", hint: "Version control", logo: "/logos/git.svg" },
      { name: "Burp Suite", hint: "Web security testing proxy", logo: "/logos/burp-suite.svg" },
    ] as Tool[],
  },
  {
    company: "D Y Patil International University",
    role: "Teaching Associate",
    type: "Part-time, contract",
    dates: "Sep 2025 to Dec 2025",
    place: "Akurdi, Pune, on-site",
    summary:
      "For one semester I taught programming and data structures and algorithms to BCA and MCA students, and mentored 1000+ students across BTech, BCA and MCA.",
    points: [
      "Ran Design and Analysis of Algorithms on my own from start to finish: lectures, notes, the semester question paper, labs, vivas and evaluations.",
      "Held extra technical sessions for BTech students on core computer science.",
      "Gave sessions on on-campus and off-campus placements, what the industry expects from freshers, and Git and GitHub crash courses.",
      "Students recognised my mentor-first approach, clear explanations and real-world focus.",
    ],
    logo: { src: "/logos/dypiu.png", w: 256, h: 121 },
    tools: [
      { name: "C++", hint: "Programming language", logo: "/logos/cplusplus.svg" },
      { name: "Git", hint: "Version control", logo: "/logos/git.svg" },
    ] as Tool[],
  },
];

/* ---- Expertise ----
   Logos live in public/logos. They come from Devicon, Simple Icons, or the company's
   or tool's own site or repository. Where no official logo exists, `icon` names a plain
   Lucide symbol instead, so nothing pretends to be a brand. */
export type Logo = { src: string; w: number; h: number; plate?: string };
export type Glyph = "api" | "llm" | "prompt" | "agent" | "terminal" | "web" | "android" | "dsa" | "os" | "network" | "oop" | "rag" | "hooks" | "subagents" | "skills";
/** `dark` puts a light plate behind logos that would vanish in dark mode. */
export type Tool = { name: string; hint: string; logo?: string; icon?: Glyph; dark?: boolean };

export const software = {
  title: "Software development",
  intro: "Full-stack work on an enterprise banking portal, from the screens to the database.",
  project: {
    name: "City Union Bank, Admin Portal",
    text: "An enterprise banking administration portal. I’ve worked across 20+ of its modules.",
    logo: { src: "/logos/city-union-bank.svg", w: 324, h: 309 } as Logo,
    points: [
      "Role-based access control (RBAC)",
      "Audit trail and activity monitoring",
      "Card management",
      "Notification and banner management",
      "FAQ management",
      "Co-browsing with secure session management",
      "API integration, debugging and testing",
      "Production issue resolution",
    ],
  },
  tools: [
    { name: "React.js", hint: "User interface library", logo: "/logos/react.svg" },
    { name: "JavaScript", hint: "Programming language", logo: "/logos/javascript.svg" },
    { name: "C#", hint: "Programming language", logo: "/logos/csharp.svg" },
    { name: "REST APIs", hint: "How the frontend and backend talk", icon: "api" },
    { name: "Oracle Database", hint: "Relational database", logo: "/logos/oracle.svg" },
    { name: "Apache Kafka", hint: "Event streaming", logo: "/logos/kafka.svg", dark: true },
    { name: "Git", hint: "Version control", logo: "/logos/git.svg" },
    { name: "GitHub", hint: "Code hosting and reviews", logo: "/logos/github.svg", dark: true },
    { name: "Azure DevOps", hint: "Boards, repos and pipelines", logo: "/logos/azure-devops.svg" },
    { name: "DSA", hint: "Data structures and algorithms", icon: "dsa" },
    { name: "Operating systems", hint: "Core computer science", icon: "os" },
    { name: "Computer networks", hint: "Core computer science", icon: "network" },
    { name: "OOP", hint: "Object-oriented programming", icon: "oop" },
  ] as Tool[],
};

export const ai = {
  title: "AI engineering",
  intro: "AI-powered applications and automation, built with Claude and Claude Code.",
  points: [
    "AI-powered application development",
    "AI-assisted software engineering",
    "Intelligent automation workflows",
    "AI-powered testing and automation",
    "Intelligent screen matching",
    "Automatic UI handling",
  ],
  tools: [
    { name: "Claude", hint: "Anthropic’s AI model", logo: "/logos/claude.svg" },
    { name: "Claude Code", hint: "Agentic coding tool", logo: "/logos/claude-code.svg" },
    { name: "LLMs", hint: "Large language models", icon: "llm" },
    { name: "Prompt engineering", hint: "Getting reliable output from a model", icon: "prompt" },
    { name: "AI agents", hint: "Models that use tools to finish a task", icon: "agent" },
    { name: "RAG", hint: "Answers grounded in your own documents", icon: "rag" },
    { name: "Codex", hint: "OpenAI’s coding agent", logo: "/logos/codex.svg" },
    { name: "Antigravity", hint: "Google’s agentic development platform", logo: "/logos/antigravity.svg" },
    { name: "MCP", hint: "Connects AI models to tools and data", logo: "/logos/mcp.svg", dark: true },
    { name: "Hooks", hint: "Run checks automatically as an agent works", icon: "hooks" },
    { name: "Subagents", hint: "Split work between focused agents", icon: "subagents" },
    { name: "Agent skills", hint: "Reusable instructions for an agent", icon: "skills" },
  ] as Tool[],
  // Paste your credential link into `href` and the "View credential" button appears.
  certificate: { name: "Claude Certified", issuer: "Anthropic", logo: "/logos/claude.svg", href: "" },
};

export const security = {
  title: "Cybersecurity and application security",
  intro: "Vulnerability assessment and penetration testing (VAPT) for web, Android and iOS apps, APIs and enterprise banking systems.",
  // To add a client logo, put the file in public/logos and set `logo` like City Union Bank's.
  engagements: [
    { name: "HFCB", text: "Android application VAPT", icon: "android", logo: { src: "/logos/hfcb.svg", w: 680, h: 340 } },
    { name: "Utkarsh Small Finance Bank", text: "VAPT", icon: "web", logo: { src: "/logos/utkarsh.png", w: 50, h: 50, plate: "#5a1aa0" } },
    { name: "City Union Bank", text: "Admin Portal security assessment and related security work", icon: "web", logo: { src: "/logos/city-union-bank.svg", w: 324, h: 309 } },
  ] as { name: string; text: string; icon: Glyph; logo?: Logo }[],
  points: [
    "Web application penetration testing",
    "Android application security testing",
    "API security testing",
    "Vulnerability assessment",
    "Authentication and authorization testing",
    "Access control testing",
    "Security misconfiguration analysis",
    "Secure session management",
    "Security reporting and remediation",
  ],
  tools: [
    { group: "Web and API security", items: [
      { name: "Burp Suite", hint: "Web security testing proxy", logo: "/logos/burp-suite.svg" },
      { name: "OWASP ZAP", hint: "Web app scanner", logo: "/logos/zap.png" },
      { name: "Postman", hint: "API client", logo: "/logos/postman.svg" },
    ] },
    { group: "Network and reconnaissance", items: [
      { name: "Nmap", hint: "Network scanner", logo: "/logos/nmap.png" },
      { name: "Gobuster", hint: "Directory and DNS brute-forcer", icon: "terminal" },
      { name: "Wireshark", hint: "Network traffic analyser", logo: "/logos/wireshark.svg" },
      { name: "Kali Linux", hint: "Security testing operating system", logo: "/logos/kalilinux.svg", dark: true },
      { name: "SecLists", hint: "Wordlists for security testing", logo: "/logos/seclists.png" },
    ] },
    { group: "Mobile app security", items: [
      { name: "MobSF", hint: "Android and iOS app analysis", logo: "/logos/mobsf.png" },
      { name: "Frida", hint: "Runtime testing for mobile apps", logo: "/logos/frida.png" },
    ] },
    { group: "Vulnerability testing", items: [
      { name: "Metasploit", hint: "Exploit testing framework", logo: "/logos/metasploit.svg" },
      { name: "Nuclei", hint: "Template-based scanner by ProjectDiscovery", logo: "/logos/projectdiscovery.png" },
      { name: "SQLMap", hint: "SQL injection testing", logo: "/logos/sqlmap.png", dark: true },
      { name: "Hydra", hint: "Login strength testing", logo: "/logos/hydra.png", dark: true },
    ] },
    { group: "Code security and SAST", items: [
      { name: "SonarQube", hint: "Static code analysis", logo: "/logos/sonarqube.svg" },
      { name: "Snyk", hint: "Dependency and code scanning", logo: "/logos/snyk.svg", dark: true },
      { name: "Trivy", hint: "Container and dependency scanner", logo: "/logos/trivy.svg", dark: true },
    ] },
  ] as { group: string; items: Tool[] }[],
};

export const projects = {
  linkfolio: {
    name: "LinkFolio",
    text: "A link-in-bio app. Sign up, add your links and share one page you can customise. I built both ends: the REST API with JWT sign-in, and the dashboard people edit from.",
    stack: "Next.js, React, Node.js, Express, MongoDB",
    live: "https://linkfolioo.netlify.app/",
    code: "https://github.com/Mohitpanjikar/LinkFolio",
  },
  commitchain: {
    name: "CommitChain",
    text: "My own version control system. It sets up new projects, tracks every change, and keeps tasks and team communication next to the code.",
    stack: "JavaScript, Git, GitHub",
    code: "https://github.com/Mohitpanjikar/CommitChain",
  },
};

export const moreProjects = [
  { name: "Unnati", text: "Stock market predictions with confidence scores and backtesting", href: "https://github.com/Mohitpanjikar/Unnati" },
  { name: "Fishing Forecast", text: "Predicts illegal fishing from location and time data", href: "https://github.com/Mohitpanjikar/Fishing-Forecast" },
  { name: "Interview prep CLI", text: "Practise DSA questions from the terminal", href: "https://github.com/Mohitpanjikar/command-line-interview-prep" },
  { name: "Terraform modules", text: "EC2, S3 and remote state on AWS", href: "https://github.com/Mohitpanjikar/terraform-infrastructure" },
];

export const channels = [
  { name: "YouTube", text: "Company-wise interview breakdowns, core CS and placement strategy", href: links.youtube },
  { name: "Topmate", text: "Mock interviews, 1:1 feedback and company-wise placement notes", href: links.topmate },
  { name: "Telegram", text: "Off-campus jobs and internships for CS and IT students, posted daily", href: links.telegram },
  { name: "Instagram", text: "@mohitxdecoded", href: links.instagram },
];

export const stats = [
  { value: 1000, label: "students mentored" },
  { value: 1000, label: "DSA problems solved" },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["C++", "Java", "C#", "JavaScript", "Python", "SQL"] },
  { group: "Frameworks", items: ["React.js", "Node.js", "Express.js", "Spring Boot", "Bootstrap", "REST APIs"] },
  { group: "Databases", items: ["Oracle", "MySQL", "MongoDB", "Redis"] },
  { group: "Tools and cloud", items: ["Kafka", "Git", "GitHub", "Azure DevOps", "Docker", "Postman", "AWS", "GCP", "Vercel"] },
  { group: "Core subjects", items: ["DSA", "OOP", "DBMS", "Operating Systems", "Networks"] },
];

/** The logos you can throw around. Skills without an official logo stay in the written list. */
export const stickers: { name: string; logo: string }[] = [
  ["React.js", "react.svg"], ["Java", "java.svg"], ["Python", "python.svg"], ["C++", "cplusplus.svg"], ["C#", "csharp.svg"], ["JavaScript", "javascript.svg"],
  ["Node.js", "nodejs.svg"], ["Express.js", "express.svg"], ["Spring Boot", "spring.svg"], ["Bootstrap", "bootstrap.svg"],
  ["Oracle", "oracle.svg"], ["MySQL", "mysql.svg"], ["MongoDB", "mongodb.svg"], ["Redis", "redis.svg"],
  ["Git", "git.svg"], ["GitHub", "github.svg"], ["Kafka", "kafka.svg"], ["Azure DevOps", "azure-devops.svg"], ["Docker", "docker.svg"], ["Postman", "postman.svg"], ["AWS", "aws.svg"], ["GCP", "gcp.svg"], ["Vercel", "vercel.svg"],
].map(([name, file]) => ({ name, logo: `/logos/${file}` }));

export const quiz = [
  { q: "How long does binary search take on a sorted array?", o: ["O(1)", "O(log n)", "O(n)"], a: 1, why: "Every look throws away half of what’s left." },
  { q: "Which data structure does breadth-first search use?", o: ["A stack", "A queue", "A heap"], a: 1, why: "First seen, first visited." },
  { q: "What does the I in ACID stand for?", o: ["Integrity", "Indexing", "Isolation"], a: 2, why: "Transactions shouldn’t see each other’s half-done work." },
  { q: "What’s the worst case for quick sort?", o: ["O(n²)", "O(n log n)", "O(n)"], a: 0, why: "Pick a bad pivot every single time and you get there." },
  { q: "Which page replacement policy can’t be built in practice?", o: ["FIFO", "LRU", "Optimal"], a: 2, why: "It would need to know the future." },
];
