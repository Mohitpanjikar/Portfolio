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
      "I’ve worked on RBAC, Audit Trail, Card Management, KFS, MITC, FAQ, Notification and Banner Management.",
      "I delivered co-browsing with secure session management and role-based access control.",
      "I carry out VAPT on web, mobile (Android and iOS), API and enterprise banking applications, and write detailed reports with clear fixes.",
      "I find and fix production defects, improve application performance, and support functional testing, UAT and production deployments.",
      "I work with development, QA and business teams to ship secure, scalable FinTech software.",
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
      "I ran Design and Analysis of Algorithms on my own from start to finish: lectures, notes, the semester question paper, labs, vivas and evaluations.",
      "I held extra technical sessions for BTech students on core computer science.",
      "I gave sessions on on-campus and off-campus placements, what the industry expects from freshers, and Git and GitHub crash courses.",
      "My students recognised my mentor-first approach, clear explanations and real-world focus.",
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
  intro: "I do full-stack work on an enterprise banking portal, from the screens to the database.",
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
  intro: "I build AI-powered applications and automation with Claude and Claude Code.",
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
  intro: "I do vulnerability assessment and penetration testing (VAPT) for web, Android and iOS apps, APIs and enterprise banking systems.",
  // To add a client logo, put the file in public/logos and set `logo` like City Union Bank's.
  engagements: [
    { name: "HFCB", text: "I carried out VAPT on the Android app", icon: "android", logo: { src: "/logos/hfcb.svg", w: 680, h: 340 } },
    { name: "Utkarsh Small Finance Bank", text: "I carried out VAPT", icon: "web", logo: { src: "/logos/utkarsh.png", w: 50, h: 50, plate: "#5a1aa0" } },
    { name: "City Union Bank", text: "I assessed the Admin Portal’s security and did related security work", icon: "web", logo: { src: "/logos/city-union-bank.svg", w: 324, h: 309 } },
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
    text: "My link-in-bio app. Sign up, add your links and share one page you can customise. I built both ends: the REST API with JWT sign-in, and the dashboard people edit from.",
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
  { name: "Unnati", text: "My stock market predictor, with confidence scores and backtesting", href: "https://github.com/Mohitpanjikar/Unnati" },
  { name: "Fishing Forecast", text: "A project I worked on that predicts illegal fishing from location and time data", href: "https://github.com/Mohitpanjikar/Fishing-Forecast" },
  { name: "Interview prep CLI", text: "My tool for practising DSA questions in the terminal", href: "https://github.com/Mohitpanjikar/command-line-interview-prep" },
  { name: "Terraform modules", text: "My setup for EC2, S3 and remote state on AWS", href: "https://github.com/Mohitpanjikar/terraform-infrastructure" },
];

export const channels = [
  { name: "YouTube", text: "I break down interviews company by company, and cover core CS and placement strategy", href: links.youtube },
  { name: "Topmate", text: "I run mock interviews and give 1:1 feedback", href: links.topmate },
  { name: "Telegram", text: "I post off-campus jobs and internships for CS and IT students every day", href: links.telegram },
  { name: "Instagram", text: "I’m @mohitxdecoded", href: links.instagram },
];

export type Testimonial = { name: string; role: string; quote: string; href?: string };
/** From a signed letter dated June 2025. The scan stays off the site because it shows a phone number, an email and a signature. */
export const recommendation: Testimonial = {
  name: "Dr. Maheshwari Biradar", role: "Head of Department, Computer Science, D Y Patil International University. Letter of recommendation, June 2025",
  quote: "I have closely mentored Mohit throughout his undergraduate journey and can confidently place him in the top 5% of students I’ve worked with.",
};
/** Whole sentences, word for word, from public LinkedIn comments and one Topmate review. */
export const testimonials: Testimonial[] = [
  { name: "Janhavi Umbre", role: "Student, D Y Patil International University", quote: "You were one of the best mentors one can have. Every topic explained by you stays clear and doubt free." },
  { name: "Srushti Kadam", role: "MCA student, AI and Data Science", quote: "He not only taught us the academic syllabus but also guided us beyond it. His valuable guidance about placements and career development helped us understand real-world expectations." },
  { name: "Topmate review", role: "November 2025", quote: "Great content really helped during my interview which eventually got me placed.", href: links.topmate },
  { name: "Krunal Patil", role: "Student, D Y Patil International University", quote: "His ability to break down complex concepts into understandable components made the subject engaging and accessible." },
  { name: "Mamta Tripathi", role: "MCA student, Artificial Intelligence", quote: "Your clear and structured teaching made complex concepts easy to understand." },
  { name: "Samiksha Palav", role: "Student, D Y Patil International University", quote: "You are truly one of the best teachers we have had in our journey so far at DYPIU." },
  { name: "Rahul Sonar", role: "MCA student, Cybersecurity", quote: "I learned a lot from you not just academically, but also in the way you explained concepts so clearly." },
  { name: "Shrushti Chavan", role: "Comment on LinkedIn", quote: "Your teaching style stands out for its clarity, relevance, and real-world perspective." },
  { name: "Nikita Hajbe", role: "Comment on LinkedIn", quote: "Your explanations were clear and easy to understand, and your support really helped us learn better." },
  { name: "Maheshwari Patil", role: "Student, D Y Patil International University", quote: "Your teaching made learning easy and enjoyable. Grateful for the experience!" },
  { name: "Deepti Gayakwad", role: "MCA student, AI and Data Science", quote: "It was great to learn some valuable skill that will help us in the near future." },
];

export const stats = [
  { value: 1000, label: "students I’ve mentored" },
  { value: 1000, label: "DSA problems I’ve solved" },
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
