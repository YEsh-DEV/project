import type { ProjectComponentProps } from "../../features/projects/types";

export default {
  title: "AgentLens (Narada) – Privacy-First Incident Investigator",
  theme: "dark",
  tags: ["java", "spring-boot", "python", "fastapi", "postgresql", "rabbitmq", "react", "typescript"],
  readTime: "9 min",
  source: "https://github.com/YEsh-DEV/Narada",
  description:
    "Self-hosted incident investigator pairing a Java 21 Spring Boot 4.2 control plane (apps/core-api, Spring Security 7) with Python FastAPI MCP (mcp==2.3.0, six read-only evidence tools) and AG-UI / A2A (a2a-sdk==1.4.0, /.well-known/agent.json) coordinators (apps/intelligence, apps/specialist), plus a React 19 / TypeScript engineering workstation (apps/dashboard). Flyway V1–V5 migrations, PostgreSQL transactional outbox (FOR UPDATE SKIP LOCKED), RabbitMQ quorum-queue job leases with epoch fencing, default-deny SecretRedactor Evidence Gateway, deterministic Assertion Engine, sanitized JSON Incident Capsules, and a 20-scenario synthetic eval harness.",
  components: [
    {
      type: "metricsStrip",
      props: {
        title: "Key Metrics",
        items: [
          { label: "MCP evidence tools", value: "6", detail: "read-only, mcp==2.3.0" },
          { label: "A2A SDK", value: "1.4.0", detail: "a2a-sdk, /.well-known/agent.json" },
          { label: "Flyway migrations", value: "V1–V5", detail: "core-api schema evolution" },
          { label: "Eval scenarios", value: "20", detail: "benchmarks/run_eval.py synthetic harness" },
          { label: "SecretRedactor", value: "default-deny", detail: "evidence gated before LLM telemetry" },
        ],
      },
    },
    {
      type: "text",
      props: {
        title: "The problem",
        text:
          "Incident response teams paste raw logs, secrets, and source code into public LLMs with no redaction, no evidence trail, and no way to tell whether an answer came from checked evidence or LLM confabulation. I built Narada as a privacy-first, self-hosted investigator: a default-deny Evidence Gateway redacts secrets before telemetry touches any LLM, a deterministic Assertion Engine separates evidence checks from generation, and every answer is backed by a sanitized Incident Capsule validated end-to-end.",
      },
    },
    {
      type: "architectureFlow",
      props: {
        title: "Investigation & coordination architecture",
        subtitle: "Spring Boot control plane + FastAPI MCP/A2A coordinators + React workstation",
        nodes: [
          { id: "dashboard", title: "React 19 + TypeScript dashboard", layer: "Workstation", detail: "Engineering UI for incident investigation", metric: "React 19" },
          { id: "core-api", title: "Spring Boot 4.2 control plane", layer: "Control plane", detail: "apps/core-api, Spring Security 7, Flyway V1–V5", metric: "Java 21" },
          { id: "outbox", title: "Transactional outbox", layer: "Reliability", detail: "PostgreSQL FOR UPDATE SKIP LOCKED polling", metric: "PostgreSQL" },
          { id: "rabbitmq", title: "RabbitMQ quorum queues", layer: "Job bus", detail: "Job leases with epoch fencing", metric: "quorum" },
          { id: "mcp", title: "FastAPI MCP server", layer: "Evidence", detail: "mcp==2.3.0, six read-only evidence tools", metric: "Python" },
          { id: "a2a", title: "A2A coordinator", layer: "Coordination", detail: "a2a-sdk==1.4.0, /.well-known/agent.json", metric: "A2A" },
          { id: "intelligence", title: "apps/intelligence", layer: "Coordinator", detail: "AG-UI + A2A intelligence coordinator", metric: "Python" },
          { id: "specialist", title: "apps/specialist", layer: "Coordinator", detail: "Specialist investigation coordinator", metric: "Python" },
          { id: "redactor", title: "SecretRedactor Evidence Gateway", layer: "Privacy", detail: "Default-deny redaction before LLM telemetry", metric: "default-deny" },
          { id: "capsule", title: "Incident Capsule", layer: "Artifact", detail: "Sanitized JSON, validated by tools/capsule_validate.py", metric: "validated" },
        ],
        flows: [
          { from: "dashboard", to: "core-api", label: "investigation request" },
          { from: "core-api", to: "outbox", label: "event persisted" },
          { from: "outbox", to: "rabbitmq", label: "job lease (epoch-fenced)" },
          { from: "rabbitmq", to: "mcp", label: "evidence read" },
          { from: "mcp", to: "redactor", label: "secret redaction" },
          { from: "redactor", to: "a2a", label: "sanitized telemetry" },
          { from: "a2a", to: "capsule", label: "Incident Capsule" },
        ],
      },
    },
    {
      type: "incidentLog",
      props: {
        title: "Incident & fix log",
        subtitle: "Real issues from git history",
        entries: [
          {
            id: "AL-001",
            severity: "critical",
            issue: "SSRF bypass via IPv6 ULA and IPv4-mapped addresses",
            symptom: "Attacker-controlled URLs reached internal services through IPv6 unique-local or IPv4-mapped IPv6 addresses that bypassed the IPv4 allowlist.",
            rootCause: "The HTTP connector validated only IPv4 literals; IPv6 ULA (fc00::/7) and IPv4-mapped IPv6 (::ffff:10.0.0.1) slipped through.",
            fix: "Closed IPv6 ULA and IPv4-mapped SSRF bypasses and enforced fail-closed Git source allowlists.",
            verifiedBy: "SSRF matrix test passes; only allowlisted Git hosts reachable",
          },
          {
            id: "AL-002",
            severity: "high",
            issue: "Confident hallucinated answers from stale telemetry",
            symptom: "Assertion Engine returned answers with high confidence despite missing or stale Prometheus/Loki data.",
            rootCause: "No polling freshness bound and no UNKNOWN state; stale metrics were treated as current evidence.",
            fix: "Added Prometheus/Loki polling freshness bounds and an UNKNOWN state instead of confident hallucinated answers.",
            verifiedBy: "Eval harness returns UNKNOWN for stale inputs; 20-scenario synthetic eval passes",
          },
          {
            id: "AL-003",
            severity: "medium",
            issue: "Report finalization and SSE chunk races",
            symptom: "Epoch-fenced reports could be partially finalized; live SSE chunks interleaved under virtual threads.",
            rootCause: "No atomic finalization boundary per epoch; virtual-thread SSE chunks were not sequence-guarded.",
            fix: "Atomically finalized epoch-fenced reports and streamed live virtual-thread SSE chunks with per-epoch sequencing.",
            verifiedBy: "Concurrent finalization test; no torn reports or interleaved chunks",
          },
        ],
      },
    },
    {
      type: "decisionGrid",
      props: {
        title: "Architecture decisions",
        decisions: [
          {
            challenge: "LLM provider",
            options: "Hardcode one provider vs BYOLLM abstraction",
            chosen: "BYOLLM (none / local ollama / openai / gemini)",
            outcome: "Operators choose the model; air-gapped deployments use local ollama, none disables generation entirely",
          },
          {
            challenge: "Evidence privacy",
            options: "Redact after LLM vs default-deny before LLM",
            chosen: "Default-deny SecretRedactor Evidence Gateway",
            outcome: "Secrets never reach the LLM; redaction is enforced before telemetry",
          },
          {
            challenge: "Job coordination",
            options: "Plain queue vs epoch-fenced leases",
            chosen: "RabbitMQ quorum queues with epoch fencing",
            outcome: "Stale workers cannot overwrite newer epochs; crash recovery is safe",
          },
        ],
      },
    },
    {
      type: "benchmarkBars",
      props: {
        title: "Evaluation benchmarks",
        subtitle: "20-scenario synthetic eval harness",
        unit: "scenarios",
        rows: [
          { label: "Eval scenarios", value: 20, displayValue: "20", note: "benchmarks/run_eval.py" },
        ],
      },
    },
  ],
} as const satisfies ProjectComponentProps;