import type { ProjectPreview } from "../../types";

export default [
  {
    title: "Nexi – Voice-Driven AI Campus Assistant",
    slug: "nexi",
    description:
      "Real-time LiveKit voice assistant (English, Telugu & Hindi) with FastAPI, hybrid BM25 + vector retrieval, reranking, and relevance-based abstention.",
    skills: ["python", "fastapi", "livekit", "chromadb", "bm25", "react", "javascript"],
    liveUrl: "https://nexi-ntl.vercel.app/",
    sourceUrl: "https://github.com/YEsh-DEV/nexi-ntl",
  },
  {
    title: "PayCore – Payments & Settlement Platform",
    slug: "paycore",
    description:
      "Java 21 & Spring Boot double-entry financial ledger with Kafka transactional outbox, PostgreSQL invariants (1,900 req/s @ 77 ms p99), reconciliation, and TypeScript console.",
    skills: ["java", "spring-boot", "postgresql", "kafka", "redis", "react", "typescript", "docker"],
    liveUrl: undefined,
    sourceUrl: "https://github.com/YEsh-DEV/Payments-Settlement-Platform",
  },
  {
    title: "AgentLens (Narada) – Incident Investigator",
    slug: "agentlens",
    description:
      "Self-hosted reliability & incident investigator combining Spring Boot, RabbitMQ, FastAPI MCP/A2A coordinators, default-deny SecretRedactor evidence gating, and React UI.",
    skills: ["java", "spring-boot", "python", "fastapi", "postgresql", "rabbitmq", "react", "typescript"],
    liveUrl: undefined,
    sourceUrl: "https://github.com/YEsh-DEV/Narada",
  },
  {
    title: "Palm Vein Biometric Payment Terminal",
    slug: "palmvein",
    description:
      "Edge-native 850nm NIR palm-vein payment terminal on Raspberry Pi 5 running 1.61M-param AMPVNet ONNX inference (<180 ms end-to-end) with FastAPI & React kiosk.",
    skills: ["python", "onnx", "fastapi", "mediapipe", "opencv", "react", "sqlite"],
    liveUrl: undefined,
    sourceUrl: "https://github.com/YEsh-DEV/vein-detection",
  },
] as const satisfies ProjectPreview[];