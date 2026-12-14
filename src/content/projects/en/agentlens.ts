import type { ProjectContent } from "../../types";

export default {
  title: "AgentLens (Narada) – Privacy-First Incident Investigator",
  theme: "dark",
  tags: ["java", "spring-boot", "python", "fastapi", "postgresql", "rabbitmq", "react", "typescript"],
  videoBorder: false,
  source: "https://github.com/YEsh-DEV/Narada",
  description:
    "Architected a privacy-first, self-hosted incident investigator and reliability-testing toolkit pairing a Java 21 Spring Boot control plane with SSRF-safe HTTP/Prometheus/Loki/Git connectors, PostgreSQL transactional outbox, and RabbitMQ quorum-queue job leases.<br/><br/>Built a bounded Python FastAPI MCP + A2A investigation coordinator with default-deny SecretRedactor evidence gating, deterministic Assertion Engine evaluation, sanitized Incident Capsules, and a React/TypeScript engineering dashboard.",
  components: [],
} as const satisfies ProjectContent;
