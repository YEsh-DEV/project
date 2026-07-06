import thumbnailPlaceholder from "../../../assets/thumbnails/placeholder.png";

import type { ProjectPreview } from "../../types";

export default [
  {
    title: "Nexi",
    slug: "nexi",
    thumbnail: thumbnailPlaceholder,
    description: "RAG-based Voice Agent",
  },
  {
    title: "Customer Churn Prediction",
    slug: "churnpulse",
    thumbnail: thumbnailPlaceholder,
    description: "XGBoost Churn Predictive Platform",
  },
  {
    title: "Temporal-Causal GraphRAG",
    slug: "graphrag",
    thumbnail: thumbnailPlaceholder,
    description: "GraphRAG for APT Threat Prediction",
  },
  {
    title: "NCAA Tournament Prediction",
    slug: "ncaa",
    thumbnail: thumbnailPlaceholder,
    description: "XGBoost Tournament Outcome Classifier",
  },
] as const satisfies ProjectPreview[];
