import type { ProjectContent } from "../../types";

export default {
  title: "Nexi – Full Stack AI Voice Assistant",
  theme: "dark",
  tags: ["python", "llamaindex", "chromadb", "livekit", "groq"],
  videoBorder: false,
  live: "https://nexi-ntl.vercel.app/",
  source: "https://github.com/YEsh-DEV/nexi-ntl",
  description:
    "Architected a full-stack AI voice assistant using LlamaIndex, ChromaDB, LiveKit, and Groq with intelligent query routing across campus PDFs and structured JSON, reducing response latency to 340 ms.<br/><br/>Implemented persistent conversational memory and grounding mechanisms, achieving 98.4% grounded response accuracy while minimizing hallucinations through retrieval-augmented generation.",
  components: [],
} as const satisfies ProjectContent;
