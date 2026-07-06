import type { ProjectContent } from "../../types";

export default {
  title: "Temporal-Causal GraphRAG for APT Prediction",
  theme: "dark",
  tags: ["python", "pytorch", "chromadb", "networkx", "neo4j"],
  videoBorder: false,
  source: "https://github.com/YEsh-DEV/Next-TTP-Prediction",
  description:
    "Built a temporal GraphRAG framework combining Neo4j, ChromaDB, and PyTorch for actor-aware cyber attack prediction across historical MITRE ATT&CK sequences.<br/><br/>Achieved Hits@1: 41.38% and Hits@3: 87.93%, outperforming five baseline models including GAT, R-GCN, and Gemini LLM.",
  components: [],
} as const satisfies ProjectContent;
