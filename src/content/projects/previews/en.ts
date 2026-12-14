import thumbnailPlaceholder from "../../../assets/thumbnails/placeholder.png";

import type { ProjectPreview } from "../../types";

export default [
  {
    title: "Nexi – Full Stack AI Voice Assistant",
    slug: "nexi",
    thumbnail: thumbnailPlaceholder,
    description:
      "Voice-driven AI campus assistant built with LlamaIndex, ChromaDB, LiveKit, and Groq — achieving 340 ms response latency and 98.4% grounded accuracy.",
  },
  {
    title: "Customer Churn Prediction",
    slug: "churnpulse",
    thumbnail: thumbnailPlaceholder,
    description:
      "Dockerized XGBoost churn platform with Stratified K-Fold cross-validation, FastAPI telemetry endpoints, and SQLite audit history — lifting accuracy from 62% to 80%.",
  },
  {
    title: "Temporal-Causal GraphRAG",
    slug: "graphrag",
    thumbnail: thumbnailPlaceholder,
    description:
      "Actor-aware cyber attack prediction framework combining Neo4j, ChromaDB, and PyTorch across MITRE ATT&CK sequences (Hits@1: 41.38%, Hits@3: 87.93%).",
  },
  {
    title: "NCAA Tournament Prediction",
    slug: "ncaa",
    thumbnail: thumbnailPlaceholder,
    description:
      "Tournament outcome prediction model using XGBoost within a scikit-learn pipeline and Stratified K-Fold cross-validation, optimizing log-loss by 14%.",
  },
] as const satisfies ProjectPreview[];
