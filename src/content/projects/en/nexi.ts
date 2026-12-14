import type { ProjectContent } from "../../types";

export default {
  title: "Nexi – Voice-Driven AI Campus Assistant",
  theme: "dark",
  tags: ["python", "fastapi", "livekit", "react", "javascript", "bm25"],
  videoBorder: false,
  live: "https://nexi-ntl.vercel.app/",
  source: "https://github.com/YEsh-DEV/nexi-ntl",
  description:
    "Built a real-time campus voice assistant using LiveKit to orchestrate streaming STT–LLM–TTS conversations with interruption handling, session recovery, and English, Telugu, and Hindi support.<br/><br/>Developed a React interface over FastAPI endpoints to render grounded query responses dynamically using hybrid BM25 + vector retrieval, reranking, and relevance-based abstention.",
  components: [],
} as const satisfies ProjectContent;
