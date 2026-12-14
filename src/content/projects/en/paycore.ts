import type { ProjectContent } from "../../types";

export default {
  title: "PayCore – Payments & Settlement Platform",
  theme: "dark",
  tags: ["java", "spring-boot", "postgresql", "redis", "kafka", "react", "typescript", "docker"],
  videoBorder: false,
  source: "https://github.com/YEsh-DEV/Payments-Settlement-Platform",
  description:
    "Built a marketplace payments backend with separate identity, double-entry ledger, and settlement services; enforced mathematical zero-sum accounting invariants (I1–I8), idempotent REST operations, and PostgreSQL transactions for consistent money movement.<br/><br/>Engineered Kafka transactional-outbox workflows, fee-aware provider-file reconciliation with SLA-tracked maker-checker cases, four concurrency strategies (S4 ledger-only reaching 1,900.3 req/s at 77.42 ms p99), and a React/TypeScript operations console.",
  components: [],
} as const satisfies ProjectContent;
