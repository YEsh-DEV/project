export interface WorkProject {
  index: string;
  title: string;
  summary: string;
  stack: string;
  blogPath: string;
  githubUrl: string;
  liveUrl?: string;
}

export interface MarqueeLogo {
  name: string;
  icon: string;
}

export interface SkillGroup {
  category: string;
  items: string;
}

export interface JourneyEntry {
  period: string;
  role: string;
  organization: string;
  location: string;
  bullet: string;
  todoNote?: string;
}

export interface RecognitionItem {
  title: string;
  meta: string;
}

export const PROFILE = {
  name: "Yeshwanth Atmakuri",
  headline: "Software & AI systems engineered to stay correct under load.",
  role: "Backend & distributed systems · Applied AI, GraphRAG & edge ML",
  location: "Berhampur, India",
  availability: "Open to SDE internships (2027)",
  email: "atmakuriyeshwanth@gmail.com",
  resumePath: "/Yeshwanth_Resume.pdf",
  resumeDownloadName: "Yeshwanth_Atmakuri_Resume.pdf",
  links: {
    github: "https://github.com/YEsh-DEV",
    linkedin: "https://linkedin.com/in/yesh26",
    leetcode: "https://leetcode.com/u/Yeshwanth-233",
  },
  aboutParagraph:
    "I architect fault-tolerant backend systems and grounded AI pipelines engineered for strict correctness, predictable latency, and zero data drift. My work spans double-entry settlement ledgers and transactional outbox infrastructure in PayCore, self-hosted incident investigation with fail-closed evidence gating in Narada, trilingual real-time voice RAG in Nexi, and CPU-only edge computer vision on Raspberry Pi 5. I thrive where distributed systems rigor meets applied machine learning.",
  aboutFacts: [
    { label: "Education", value: "SRM University AP · B.Tech CSE (AI & ML), 2024–2028 · 9.20 CGPA" },
    { label: "Focus", value: "Backend, distributed systems & AI/ML engineering" },
    { label: "Languages", value: "Java, Python, C++" },
  ],
  leetcodeStats: {
    solved: 95,
    total: 3985,
    easy: 40,
    medium: 50,
    hard: 5,
  },
} as const;

export const SELECTED_WORK: WorkProject[] = [
  {
    index: "01",
    title: "PayCore",
    summary:
      "Payments platform achieving zero ledger imbalance and 0 deadlocks across 15,000 payments at 32-way concurrency; 10,000 synthetic transactions reconciled in 13.9 s with 0 false negatives.",
    stack: "Java 21 · Spring Boot · PostgreSQL · Kafka · Redis · React",
    blogPath: "/project/paycore",
    githubUrl: "https://github.com/YEsh-DEV/Payments-Settlement-Platform",
  },
  {
    index: "02",
    title: "Nexi",
    summary:
      "Voice campus assistant using hybrid BM25 + dense retrieval with reranking; scores 94% English Recall@5 on a 100-query evaluation set and runs in English, Telugu and Hindi voice modes.",
    stack: "LiveKit · Deepgram · Gemini · Sarvam TTS · BM25 · ChromaDB",
    blogPath: "/project/nexi",
    githubUrl: "https://github.com/YEsh-DEV/nexi-ntl",
    liveUrl: "https://nexi-ntl.vercel.app/",
  },
  {
    index: "03",
    title: "AgentLens (Narada)",
    summary:
      "Self-hosted reliability and incident investigator with PostgreSQL transactional outbox, RabbitMQ quorum leases, default-deny SecretRedactor evidence gating, and a 20-scenario evaluation harness.",
    stack: "Java 21 · Spring Boot · FastAPI · PostgreSQL · RabbitMQ · React · TypeScript",
    blogPath: "/project/agentlens",
    githubUrl: "https://github.com/YEsh-DEV/Narada",
  },
  {
    index: "04",
    title: "Palm Vein Biometric Authentication Terminal",
    summary:
      "AMPVNet CNN (1.61M parameters) achieving 3.43% EER and 93.44% TAR at 1% FAR on a subject-disjoint TJU600 test split; runs locally on Raspberry Pi 5 with no cloud or GPU.",
    stack: "Python · PyTorch · ONNX Runtime · OpenCV · MediaPipe · Raspberry Pi 5",
    blogPath: "/project/palmvein",
    githubUrl: "https://github.com/YEsh-DEV/vein-detection",
  },
];

const ONNX_MONO_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="none" stroke="#141414" stroke-width="5"/><circle cx="32" cy="32" r="7" fill="#141414"/><path d="M32 8v12M32 44v12M8 32h12M44 32h12" stroke="#141414" stroke-width="4" stroke-linecap="round"/></svg>',
  );

export const MARQUEE_ROW_TOP: MarqueeLogo[] = [
  { name: "Java", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/java/java-original.svg" },
  { name: "Spring Boot", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/spring/spring-original.svg" },
  { name: "PostgreSQL", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/postgresql/postgresql-original.svg" },
  { name: "Apache Kafka", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/apachekafka/apachekafka-original.svg" },
  { name: "Docker", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/docker/docker-original.svg" },
  { name: "AWS", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/amazonwebservices/amazonwebservices-original-wordmark.svg" },
];

export const MARQUEE_ROW_BOTTOM: MarqueeLogo[] = [
  { name: "Python", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/python/python-original.svg" },
  { name: "PyTorch", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/pytorch/pytorch-original.svg" },
  { name: "ONNX Runtime", icon: ONNX_MONO_SVG },
  { name: "FastAPI", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/fastapi/fastapi-original.svg" },
  { name: "OpenCV", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/opencv/opencv-original.svg" },
  { name: "Neo4j", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/neo4j/neo4j-original.svg" },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Languages",
    items: "Java, Python, C++, SQL, TypeScript",
  },
  {
    category: "Backend & Systems",
    items: "Spring Boot, FastAPI, PostgreSQL, Apache Kafka, Redis, Docker, AWS",
  },
  {
    category: "AI & ML",
    items: "PyTorch, ONNX Runtime, OpenCV, RAG, GraphRAG, LiveKit",
  },
];

export const JOURNEY_ENTRIES: JourneyEntry[] = [
  {
    period: "Aug 2026 – Dec 2026", // TODO(owner): confirm whether to display "Aug 2026 – Present"
    role: "AI Automation Intern",
    organization: "Advfiction Company",
    location: "Remote",
    bullet:
      "Built automation workflows across WhatsApp automation, hospital management and travel CRM projects, plus an AI voice receptionist for hospitals.",
    todoNote: "Check with owner whether end date should display 'Present'",
  },
  {
    period: "May 2026 – Jul 2026",
    role: "Research Intern",
    organization: "SRM University AP",
    location: "Remote",
    bullet:
      "Achieved 41.38% Hits@1 on MITRE ATT&CK next-technique prediction with a RotatE knowledge-graph embedding model in PyTorch.",
  },
  {
    period: "Mar 2026 – Aug 2026",
    role: "Semester Exchange",
    organization: "Universiti Teknologi Malaysia",
    location: "Johor Bahru",
    bullet: "Completed an international semester exchange in Computer Science and AI engineering.",
  },
  {
    period: "Jan 2026 – Mar 2026",
    role: "AI Engineering Intern",
    organization: "Simsy AI",
    location: "Remote",
    bullet: "Achieved 32% lower audio payload latency on AWS and 45% lower container baseline storage.",
  },
  {
    period: "2024 – 2028",
    role: "B.Tech CSE (AI & ML)",
    organization: "SRM University AP",
    location: "Amaravati · 9.20 CGPA",
    bullet:
      "Undergraduate foundation in DSA, Object-Oriented Design, OS, DBMS, Computer Networks, distributed systems, and ML.",
  },
];

export const ACHIEVEMENTS_AND_CERTIFICATIONS: RecognitionItem[] = [
  {
    title: "Smart India Hackathon (SIH) — 2× Internal Qualifier",
    meta: "Top 45 of 300+ teams · 2025 & 2026",
  },
  {
    title: "IBM Data Science Professional Certificate",
    meta: "Coursera",
  },
  {
    title: "IBM Retrieval-Augmented Generation (RAG) and Agentic AI Professional Certificate",
    meta: "Coursera",
  },
  {
    title: "Introduction to Software Engineering",
    meta: "Coursera",
  },
];
