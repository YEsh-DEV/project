import type { ProjectContent } from "../../types";

export default {
  title: "Customer Churn Predictive Platform (ChurnPulse)",
  theme: "dark",
  tags: ["python", "react", "fastapi", "xgboost", "sqlite", "docker", "recharts"],
  videoBorder: false,
  source: "https://github.com/YEsh-DEV/Customer-Churn-Predection",
  description:
    "Engineered an XGBoost machine learning pipeline with Stratified K-Fold cross-validation to boost baseline risk scoring accuracy from 62% to 80%, exposing real-time prediction artifacts via asynchronous FastAPI endpoints.<br/><br/>Implemented SQLAlchemy ORM abstractions to compile interactive business telemetry matrices from an underlying SQLite audit engine, safely preserving user lookup histories.<br/><br/>Containerized frontend and backend microservices using multi-stage Dockerfiles orchestrated via Docker Compose networks to enforce complete architectural parity.",
  components: [],
} as const satisfies ProjectContent;
