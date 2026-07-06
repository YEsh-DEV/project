import type { ProjectContent } from "../../types";

export default {
  title: "Nexi",
  theme: "dark",
  tags: ["python", "langchain", "qdrant"],
  videoBorder: false,
  source: "https://github.com/YEsh-DEV/nexi-ntl",
  description:
    "Nexi is a voice driven AI assistant to help university students get quick and accurate answers to their queries about their campus life, using a Retrieval-Augmented Generation pipeline to provide information from base university documents.<br/><br/>It uses a dual RAG system with a smart query router that automatically selects the correct data source (PDFs or JSON) to ensure contextual accuracy. Designed with persistent sessions enabling conversation memory, reconnection continuity, and seamless STT–TTS integration.",
  components: [],

} as const satisfies ProjectContent;
