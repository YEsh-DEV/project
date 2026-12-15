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
    visual: {
      eyebrow: "VOICE RAG PIPELINE",
      badge: "98.4% Grounded",
      steps: [
        "Deepgram Nova-3 STT (~120 ms)",
        "BM25 + ChromaDB RRF (k=60)",
        "Cross-Encoder Gate (>= 3.564)",
        "Gemini Flash + Sarvam TTS (EN/TE/HI)",
      ],
      metrics: [
        { label: "Response", value: "~340 ms" },
        { label: "PDF Chunks", value: "817" },
        { label: "Languages", value: "3" },
      ],
    },
  },
  {
    title: "PayCore – Payments & Settlement Platform",
    slug: "paycore",
    description:
      "Java 21 & Spring Boot double-entry financial ledger with Kafka transactional outbox, PostgreSQL invariants (1,900 req/s @ 77 ms p99), reconciliation, and TypeScript console.",
    skills: ["java", "spring-boot", "postgresql", "kafka", "redis", "react", "typescript", "docker"],
    liveUrl: undefined,
    sourceUrl: "https://github.com/YEsh-DEV/Payments-Settlement-Platform",
    visual: {
      eyebrow: "SETTLEMENT LEDGER ENGINE",
      badge: "I1–I8 Verified",
      steps: [
        "Idempotent REST + Ledger API",
        "Double-Entry Append-Only (S4)",
        "PostgreSQL Outbox → Kafka KRaft",
        "4-Stage Recon + Maker-Checker",
      ],
      metrics: [
        { label: "S4 Throughput", value: "1,900 req/s" },
        { label: "p99 Latency", value: "77.42 ms" },
        { label: "Violations", value: "0" },
      ],
    },
  },
  {
    title: "AgentLens (Narada) – Incident Investigator",
    slug: "agentlens",
    description:
      "Self-hosted reliability & incident investigator combining Spring Boot, RabbitMQ, FastAPI MCP/A2A coordinators, default-deny SecretRedactor evidence gating, and React UI.",
    skills: ["java", "spring-boot", "python", "fastapi", "postgresql", "rabbitmq", "react", "typescript"],
    liveUrl: undefined,
    sourceUrl: "https://github.com/YEsh-DEV/Narada",
    visual: {
      eyebrow: "EVIDENCE & TRIAGE CONTROL PLANE",
      badge: "Default-Deny Gate",
      steps: [
        "Spring Boot 4.2 + Outbox",
        "RabbitMQ Quorum Epoch Leases",
        "MCP Evidence + SecretRedactor",
        "Assertion Engine → Capsule",
      ],
      metrics: [
        { label: "MCP Tools", value: "6 Read-Only" },
        { label: "Eval Suite", value: "20 Cases" },
        { label: "SSRF Policy", value: "Fail-Closed" },
      ],
    },
  },
  {
    title: "Palm Vein Biometric Payment Terminal",
    slug: "palmvein",
    description:
      "Edge-native 850nm NIR palm-vein payment terminal on Raspberry Pi 5 running 1.61M-param AMPVNet ONNX inference (<180 ms end-to-end) with FastAPI & React kiosk.",
    skills: ["python", "onnx", "fastapi", "mediapipe", "opencv", "react", "sqlite"],
    liveUrl: undefined,
    sourceUrl: "https://github.com/YEsh-DEV/vein-detection",
    visual: {
      eyebrow: "EDGE NIR BIOMETRIC TERMINAL",
      badge: "Pi 5 CPU-Only",
      steps: [
        "850nm NIR Camera (0.60R Weight)",
        "MediaPipe 21-Landmark Pv1/Pv2 ROI",
        "AMPVNet 1.61M ONNX → 512-D",
        "BLAS Cosine Search (S = M @ p)",
      ],
      metrics: [
        { label: "End-to-End", value: "<180 ms" },
        { label: "Cosine Match", value: "<1 ms" },
        { label: "Cloud / GPU", value: "Zero" },
      ],
    },
  },
] as const satisfies ProjectPreview[];
