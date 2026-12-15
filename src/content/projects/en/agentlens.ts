import type { ProjectContent } from "../../types";

export default {
  title: "AgentLens (Narada) – Privacy-First Incident Investigator",
  subtitle: "Self-Hosted SRE & AI Triage Toolkit",
  role: "Full-Stack Distributed Systems Architect",
  timeline: "Java 21 · Python · MCP + A2A",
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
        title: "Origin Story & Core Problem",
        text:
          "During production outages, engineers routinely copy stack traces, bearer tokens, internal hostnames, and customer logs straight into cloud LLM chats—leaking secrets while still getting confident guesses detached from actual Prometheus/Loki evidence.<br/><br/>Narada (AgentLens V1) grew out of a strict architectural rule: telemetry inspection must remain inside a self-hosted Java 21 security boundary, every byte must pass a default-deny <code>SecretRedactor</code> gateway before reaching any model, and deterministic evidence assertions must stay cleanly separated from LLM synthesis so the system outputs an explicit <code>UNKNOWN</code> when evidence is stale or absent.",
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
        title: "Verification & Protocol Scope",
        subtitle: "End-to-end deterministic & BYOLLM reliability checks",
        unit: "items",
        rows: [
          { label: "Synthetic eval scenarios", value: 20, displayValue: "20 scenarios", note: "benchmarks/run_eval.py", highlight: true },
          { label: "Read-only MCP tools", value: 6, displayValue: "6 tools", note: "mcp==2.3.0 read-only evidence gate" },
          { label: "Flyway schema revisions", value: 5, displayValue: "V1–V5", note: "outbox + quorum-lease persistence" },
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "Engineering Takeaways",
        items: [
          "<strong>IPv6 SSRF edge cases matter:</strong> naive IPv4 CIDR filtering passes IPv6 ULA (<code>fc00::/7</code>) and IPv4-mapped IPv6 literals directly to internal telemetry hosts.",
          "<strong>Separate assertion from generation:</strong> keeping deterministic Prometheus/Loki freshness rules in the Assertion Engine lets Narada surface explicit <code>UNKNOWN</code> gaps rather than smooth guesses when metrics stall.",
          "<strong>Epoch fencing protects async leases:</strong> atomic epoch-fenced RabbitMQ quorum job finalization stops late workers from clobbering newer investigation state.",
        ],
      },
    },
  ],
} satisfies ProjectContent;