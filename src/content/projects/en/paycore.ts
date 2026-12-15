import type { ProjectContent } from "../../types";

export default {
  title: "PayCore – Payments & Settlement Platform",
  subtitle: "Double-Entry Ledger & Reconciliation Engine",
  role: "Backend & Systems Architect",
  timeline: "Java 21 · Spring Boot 3.3",
  theme: "dark",
  tags: ["java", "spring-boot", "postgresql", "kafka", "redis", "react", "typescript", "docker"],
  readTime: "10 min",
  source: "https://github.com/YEsh-DEV/Payments-Settlement-Platform",
  description:
    "Double-entry marketplace ledger + settlement & reconciliation engine in Java 21, Spring Boot 3.3.6, PostgreSQL 16 (3 isolated DBs: identity, ledger, settlement), Kafka KRaft, Redis 7, Nginx, React 19 + TypeScript. Invariants I1–I8 verified by 1,500 jqwik property checks and PostgreSQL triggers. Four hot-account concurrency strategies benchmarked on live OpenJDK 21 + PostgreSQL 16.6; S4 Ledger-Only reached 1,900.3 req/s at 77.42 ms p99 (4.1x baseline, zero invariant violations).",
  components: [
    {
      type: "metricsStrip",
      props: {
        title: "Key Metrics",
        items: [
          { label: "Invariants", value: "I1–I8", detail: "zero-sum ledger invariants" },
          { label: "Property checks", value: "1,500", detail: "jqwik property-based tests" },
          { label: "Databases", value: "3", detail: "identity / ledger / settlement (isolated)" },
          { label: "Peak throughput (S4)", value: "1,900.3 req/s", detail: "Workload W2, c=32" },
          { label: "p99 latency (S4)", value: "77.42 ms", detail: "4.1x baseline throughput" },
          { label: "Invariant violations (S4)", value: "0", detail: "across benchmark run" },
        ],
      },
    },
    {
      type: "text",
      props: {
        title: "Origin Story & Core Problem",
        text:
          "In multi-sided marketplaces, balances are easy to corrupt under concurrency: hot platform accounts (<code>PROVIDER_RECEIVABLE</code>, <code>PLATFORM_FEE_REVENUE</code>) serialize transactions, retried client requests risk double-posting, and lump-sum bank settlements rarely arrive neatly aligned 1-for-1 with internal captures.<br/><br/>Rather than mocking money movement behind CRUD updates, I designed PayCore around strict double-entry zero-sum invariants (I1–I8) enforced jointly by application domain objects, PostgreSQL triggers (<code>trg_ledger_entry_immutability</code>), and 1,500 jqwik property-based checks—paired with a 4-stage reconciliation pipeline and dual-control maker-checker discrepancy resolution.",
      },
    },
    {
      type: "architectureFlow",
      props: {
        title: "Ledger & settlement architecture",
        subtitle: "Three isolated databases, Kafka KRaft outbox, Redis cache, React console",
        nodes: [
          { id: "api", title: "REST API (Spring Boot 3.3.6)", layer: "Interface", detail: "Idempotent REST operations, maker-checker endpoints", metric: "Java 21" },
          { id: "ledger", title: "Ledger DB (PostgreSQL 16)", layer: "Storage", detail: "Double-entry entries, immutable by trigger", metric: "trg_ledger_entry_immutability" },
          { id: "identity", title: "Identity DB", layer: "Storage", detail: "User/account identity, isolated from ledger", metric: "PostgreSQL 16" },
          { id: "settlement", title: "Settlement DB", layer: "Storage", detail: "Provider settlement & reconciliation state", metric: "PostgreSQL 16" },
          { id: "kafka", title: "Kafka KRaft", layer: "Event bus", detail: "ledger.domain-events + .dlq topics", metric: "KRaft" },
          { id: "outbox", title: "Transactional outbox", layer: "Reliability", detail: "FOR UPDATE SKIP LOCKED polling, exactly-once publish", metric: "PostgreSQL trigger" },
          { id: "redis", title: "Redis 7", layer: "Cache", detail: "Hot-account lock caching, idempotency keys", metric: "Redis 7" },
          { id: "console", title: "React 19 + TypeScript console", layer: "UI", detail: "Operations dashboard for ledger & reconciliation", metric: "React 19" },
        ],
        flows: [
          { from: "api", to: "ledger", label: "double-entry write" },
          { from: "ledger", to: "outbox", label: "event persisted" },
          { from: "outbox", to: "kafka", label: "publish domain event" },
          { from: "api", to: "redis", label: "idempotency/lock" },
          { from: "settlement", to: "console", label: "reconciliation view" },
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
            id: "PC-001",
            severity: "critical",
            issue: "Synthetic benchmark formula in perf/run-benchmark.py",
            symptom: "Benchmark numbers looked too good; an in-memory formula generated results instead of hitting the real API.",
            rootCause: "The benchmark script computed synthetic JSON responses rather than driving live OpenJDK 21 + PostgreSQL 16.6 endpoints.",
            fix: "Deleted 240 synthetic JSON files and replaced the workload with honest k6 tests hitting the real stack.",
            verifiedBy: "Re-ran k6 Workload W2 at c=32; S0=457.5 req/s, S1=470.7 req/s, S2=81.8 req/s, S4=1,900.3 req/s",
          },
          {
            id: "PC-002",
            severity: "high",
            issue: "Crash recovery measured poorly",
            symptom: "No hard data on JVM or PostgreSQL crash recovery time; recovery claims were anecdotal.",
            rootCause: "No crash-test harness existed to measure real recovery under kernel SIGKILL.",
            fix: "Added scripts/crash-test executing real kernel SIGKILL across 50 JVM runs (median 7,073 ms recovery) and 20 PostgreSQL WAL runs (median 640 ms recovery).",
            verifiedBy: "Median JVM recovery 7,073 ms; median PostgreSQL WAL recovery 640 ms",
          },
          {
            id: "PC-003",
            severity: "high",
            issue: "Spring AOP self-invocation bypassed transactional advice",
            symptom: "Self-called methods within the same @Service bean did not run under @Transactional, so writes committed outside transaction boundaries.",
            rootCause: "Spring AOP proxy-based interception only applies to external calls; a method calling this.transactionalMethod() on itself bypasses the proxy.",
            fix: "Injected the self-proxy via AopContext.currentProxy() / self-injection and re-routed internal calls through the proxy so @Transactional applies.",
            verifiedBy: "PostgreSQL trigger ck_cases_maker_checker enforces immutability; 1,500 jqwik checks pass",
          },
          {
            id: "PC-004",
            severity: "medium",
            issue: "Idempotency status code not persisted",
            symptom: "Retried idempotent requests returned different status codes on replay.",
            rootCause: "No DB column recorded the idempotency response status code for replay.",
            fix: "Added Flyway V5__idempotency_status_code.sql to store the status code per idempotency key.",
            verifiedBy: "Idempotent retry returns identical status and body; Flyway migration applies cleanly",
          },
        ],
      },
    },
    {
      type: "decisionGrid",
      props: {
        title: "Concurrency strategy trade-offs",
        decisions: [
          {
            challenge: "Hot-account locking",
            options: "S0 Pessimistic / S1 Late-Lock / S2 Striped (N=16) / S4 Ledger-Only",
            chosen: "S4 Ledger-Only",
            outcome: "1,900.3 req/s at 77.42 ms p99 (4.1x S0 baseline), 0 invariant violations; S2 striped regressed to 81.8 req/s at 3,053.08 ms p99 from lock contention",
          },
          {
            challenge: "Event durability",
            options: "Fire-and-forget vs transactional outbox",
            chosen: "PostgreSQL transactional outbox with FOR UPDATE SKIP LOCKED",
            outcome: "Exactly-once Kafka publish; survives consumer crashes without duplicate events",
          },
          {
            challenge: "DB isolation",
            options: "Single shared DB vs 3 isolated DBs",
            chosen: "3 isolated DBs (identity, ledger, settlement)",
            outcome: "Ledger DB can be tuned for immutability triggers independently of identity and settlement workloads",
          },
        ],
      },
    },
    {
      type: "benchmarkBars",
      props: {
        title: "Hot-account concurrency benchmarks (W2, c=32)",
        subtitle: "OpenJDK 21 + PostgreSQL 16.6, live benchmark",
        unit: "req/s",
        rows: [
          { label: "S0 Pessimistic", value: 457.5, displayValue: "457.5 req/s", note: "171.02 ms p99" },
          { label: "S1 Late-Lock", value: 470.7, displayValue: "470.7 req/s", note: "169.37 ms p99" },
          { label: "S2 Striped (N=16)", value: 81.8, displayValue: "81.8 req/s", note: "3,053.08 ms p99 lock contention" },
          { label: "S4 Ledger-Only", value: 1900.3, displayValue: "1,900.3 req/s", note: "77.42 ms p99, 4.1x baseline", highlight: true },
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "Engineering Takeaways",
        items: [
          "<strong>Never trust synthetic load generators:</strong> replacing in-memory formulas with real k6 traffic exposed an 81.8 req/s lock-contention bottleneck in Strategy S2 that synthetic benchmarks completely hid.",
          "<strong>Append-only beats balance row locking:</strong> decoupling immutable journal appends from snapshot balance materialization (S4 Ledger-Only) unlocked 4.1x throughput at 77.42 ms p99 with zero invariant violations.",
          "<strong>Enforce dual-control at the DB boundary:</strong> PostgreSQL trigger and check constraint guards (<code>ck_cases_maker_checker</code>) guarantee maker-checker isolation even if an API validation is bypassed.",
        ],
      },
    },
  ],
} satisfies ProjectContent;