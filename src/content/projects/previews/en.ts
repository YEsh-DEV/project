import thumbnailPlaceholder from "../../../assets/thumbnails/placeholder.png";

import type { ProjectPreview } from "../../types";

export default [
  {
    title: "Nexi – Voice-Driven AI Campus Assistant",
    slug: "nexi",
    thumbnail: thumbnailPlaceholder,
    description:
      "Real-time LiveKit voice assistant (English, Telugu & Hindi) with FastAPI, hybrid BM25 + vector retrieval, reranking, and relevance-based abstention.",
  },
  {
    title: "PayCore – Payments & Settlement Platform",
    slug: "paycore",
    thumbnail: thumbnailPlaceholder,
    description:
      "Java 21 & Spring Boot double-entry financial ledger with Kafka transactional outbox, PostgreSQL invariants (1,900 req/s @ 77 ms p99), reconciliation, and TypeScript console.",
  },
  {
    title: "AgentLens (Narada) – Incident Investigator",
    slug: "agentlens",
    thumbnail: thumbnailPlaceholder,
    description:
      "Self-hosted reliability & incident investigator combining Spring Boot, RabbitMQ, FastAPI MCP/A2A coordinators, default-deny SecretRedactor evidence gating, and React UI.",
  },
  {
    title: "Palm Vein Biometric Payment Terminal",
    slug: "palmvein",
    thumbnail: thumbnailPlaceholder,
    description:
      "Edge-native 850nm NIR palm-vein payment terminal on Raspberry Pi 5 running 1.61M-param AMPVNet ONNX inference (<180 ms end-to-end) with FastAPI & React kiosk.",
  },
] as const satisfies ProjectPreview[];
