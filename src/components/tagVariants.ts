export type TagVariant =
  | "three"
  | "websockets"
  | "react"
  | "redis"
  | "gray"
  | "html"
  | "css"
  | "javascript"
  | "node"
  | "next"
  | "kubernetes"
  | "postgresql"
  | "ogl"
  | "glsl"
  // New tech tags
  | "python"
  | "langchain"
  | "llamaindex"
  | "livekit"
  | "groq"
  | "qdrant"
  | "fastapi"
  | "xgboost"
  | "sqlite"
  | "docker"
  | "recharts"
  | "pytorch"
  | "chromadb"
  | "networkx"
  | "neo4j"
  | "scikit-learn"
  | "java"
  | "spring-boot"
  | "kafka"
  | "typescript"
  | "rabbitmq"
  | "onnx"
  | "mediapipe"
  | "opencv"
  | "bm25"
  // Resume specific tags
  | "experience"
  | "education"
  | "skills";

export const tagLabels = {
  three: "Three.js",
  websockets: "WebSockets",
  react: "React",
  redis: "Redis",
  gray: "Gray",
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
  node: "Node.js",
  next: "Next.js",
  kubernetes: "Kubernetes",
  postgresql: "PostgreSQL",
  ogl: "OGL.js",
  glsl: "GLSL",
  // New tech tags
  python: "Python",
  langchain: "LangChain",
  llamaindex: "LlamaIndex",
  livekit: "LiveKit",
  groq: "Groq",
  qdrant: "Qdrant",
  fastapi: "FastAPI",
  xgboost: "XGBoost",
  sqlite: "SQLite",
  docker: "Docker",
  recharts: "Recharts",
  pytorch: "PyTorch",
  chromadb: "ChromaDB",
  networkx: "NetworkX",
  neo4j: "Neo4j",
  "scikit-learn": "scikit-learn",
  java: "Java 21",
  "spring-boot": "Spring Boot",
  kafka: "Kafka",
  typescript: "TypeScript",
  rabbitmq: "RabbitMQ",
  onnx: "ONNX",
  mediapipe: "MediaPipe",
  opencv: "OpenCV",
  bm25: "BM25",
  // Resume specific tags
  experience: "Experience",
  education: "Education",
  skills: "Skills",
} as const satisfies Record<TagVariant, string>;
