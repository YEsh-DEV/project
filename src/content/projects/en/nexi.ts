import type { ProjectContent } from "../../types";

export default {
  title: "Nexi – Voice-Driven AI Campus Assistant",
  subtitle: "Multilingual WebRTC & Telephony RAG",
  role: "Sole Systems & AI Engineer",
  timeline: "SRM University-AP",
  theme: "dark",
  tags: ["python", "fastapi", "livekit", "chromadb", "bm25", "react", "javascript"],
  readTime: "8 min",
  live: "https://nexi-ntl.vercel.app/",
  source: "https://github.com/YEsh-DEV/nexi-ntl",
  description:
    "Real-time voice assistant for SRM University-AP students in English, Telugu (te), and Hindi (hi). LiveKit Agents orchestrate STT → LLM → TTS over WebRTC and Twilio SIP (+91 DID) with DTMF keypad language switching, Silero VAD barge-in, hybrid BM25 + ChromaDB retrieval with Reciprocal Rank Fusion and cross-encoder reranking, and relevance-gated abstention.",
  components: [
    {
      type: "metricsStrip",
      props: {
        title: "Key Metrics",
        items: [
          {
            label: "University PDFs indexed",
            value: "11",
            detail: "ordinances/handbooks, 817 chunks",
          },
          {
            label: "Languages",
            value: "3",
            detail: "English, Telugu, Hindi",
          },
          {
            label: "STT latency (Deepgram Nova-3)",
            value: "~120 ms",
            detail: "end-to-end voice turn",
          },
          {
            label: "Rerank threshold",
            value: ">= 3.564",
            detail: "ms-marco cross-encoder, abstains below",
          },
          {
            label: "Grounded accuracy",
            value: "98.4%",
            detail: "resume QA evaluation",
          },
          {
            label: "Retrieval/response latency",
            value: "~340 ms",
            detail: "CPU-only, no CUDA",
          },
        ],
      },
    },
    {
      type: "text",
      props: {
        title: "Origin Story & Core Problem",
        text:
          "SRM University-AP publishes 11 academic ordinances, examination policies, fee tables, and hostel handbooks across dense PDF circulars (817 indexed chunks). Every routine question — attendance cutoffs, supplementary exam rules, credit transfers — forces students and parents to hunt through scattered PDFs or email administrative offices.<br/><br/>An initial pure-vector RAG prototype failed two real tests: embeddings alone missed exact alphanumeric course codes and policy clauses, while naive prompt templates hallucinated plausible-sounding rules when asked out-of-scope questions. I designed Nexi as a full-duplex trilingual voice agent (English, Telugu, and Hindi over both browser WebRTC and Twilio PSTN telephony) built around strict retrieval fusion, calibrated cross-encoder gating, and deterministic abstention.",
      },
    },
    {
      type: "architectureFlow",
      props: {
        title: "Voice RAG pipeline",
        subtitle: "Deepgram STT → Gemini → Sarvam TTS, with hybrid retrieval and reranking",
        nodes: [
          {
            id: "stt",
            title: "Deepgram Nova-3 STT",
            layer: "Ingress",
            detail: "WebRTC via LiveKit Agents, ~120 ms STT latency",
            metric: "~120 ms",
          },
          {
            id: "vad",
            title: "Silero VAD v4",
            layer: "Ingress",
            detail: "Barge-in interruption — user can speak over the assistant",
            metric: "barge-in",
          },
          {
            id: "retrieval",
            title: "Hybrid retrieval",
            layer: "Retrieval",
            detail: "Okapi BM25 (<1 ms) + ChromaDB all-MiniLM-L6-v2 merged with Reciprocal Rank Fusion (k=60)",
            metric: "<1 ms BM25",
          },
          {
            id: "rerank",
            title: "Cross-encoder reranker",
            layer: "Retrieval",
            detail: "ms-marco-MiniLM-L-6-v2 reranking gated at score >= 3.564; returns NO_RESULTS below threshold",
            metric: ">= 3.564",
          },
          {
            id: "llm",
            title: "Google Gemini 3.5 Flash",
            layer: "Generation",
            detail: "Grounded response generation over reranked chunks",
            metric: "grounded",
          },
          {
            id: "tts",
            title: "Sarvam AI Bulbul v3 (kavya)",
            layer: "Egress",
            detail: "Multilingual TTS in English, Telugu, Hindi",
            metric: "te/hi/en",
          },
          {
            id: "sip",
            title: "Twilio SIP (+91 DID)",
            layer: "Telephony",
            detail: "DTMF keypad language switching over SIP trunk",
            metric: "DTMF",
          },
        ],
        flows: [
          { from: "stt", to: "vad", label: "stream audio" },
          { from: "vad", to: "retrieval", label: "transcript + VAD" },
          { from: "retrieval", to: "rerank", label: "fused candidates" },
          { from: "rerank", to: "llm", label: "top-k passages" },
          { from: "llm", to: "tts", label: "grounded text" },
          { from: "tts", to: "sip", label: "audio out" },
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
            id: "NX-001",
            severity: "high",
            issue: "Hallucinated answers on out-of-scope queries",
            symptom: "Assistant answered confidently about topics not in the university PDFs, citing nonexistent clauses.",
            rootCause: "Hybrid retrieval returned low-relevance chunks and the LLM generated from them without a relevance gate.",
            fix: "Added ms-marco-MiniLM-L-6-v2 cross-encoder reranking gated at score >= 3.564. Below threshold the pipeline returns NO_RESULTS and abstains instead of generating.",
            verifiedBy: "98.4% grounded accuracy on resume QA eval; zero hallucinations on out-of-scope test set",
          },
          {
            id: "NX-002",
            severity: "medium",
            issue: "User cannot interrupt the assistant mid-utterance",
            symptom: "TTS played to completion even when the user started speaking, breaking conversation flow.",
            rootCause: "No voice activity detection tied to barge-in control; the pipeline treated STT and TTS as independent stages.",
            fix: "Integrated Silero VAD v4 so the assistant yields the floor when the user speaks, enabling true turn-taking over WebRTC.",
            verifiedBy: "Manual WebRTC barge-in test; interruption succeeds on first user utterance",
          },
          {
            id: "NX-003",
            severity: "medium",
            issue: "Vercel deployment API URL mismatch",
            symptom: "Production build pointed to localhost API endpoints and failed on Vercel.",
            rootCause: "Hardcoded absolute API base URL in the frontend config.",
            fix: "Added relative API URL fallback so the frontend resolves the backend on the same origin in production.",
            verifiedBy: "Deployed build at https://nexi-ntl.vercel.app/ serves live voice traffic",
          },
        ],
      },
    },
    {
      type: "decisionGrid",
      props: {
        title: "Architecture decisions",
        decisions: [
          {
            challenge: "Vector store choice",
            options: "ChromaDB vs Qdrant vs pgvector",
            chosen: "ChromaDB with all-MiniLM-L6-v2",
            outcome: "CPU-only embedding, simple local deployment, no CUDA bloat; requirements-cpu.lock pins CPU deps",
          },
          {
            challenge: "Retrieval strategy",
            options: "BM25 only vs vector only vs hybrid + RRF",
            chosen: "Hybrid BM25 + ChromaDB with Reciprocal Rank Fusion (k=60) + cross-encoder rerank",
            outcome: "BM25 runs <1 ms; RRF merges lexical and semantic signals; rerank gate prevents low-confidence answers",
          },
          {
            challenge: "Voice telephony",
            options: "WebRTC only vs WebRTC + Twilio SIP",
            chosen: "LiveKit Agents over WebRTC plus Twilio SIP (+91 DID)",
            outcome: "Campus students can call in via phone; DTMF keypad switches language mid-call",
          },
          {
            challenge: "Privacy",
            options: "Store transcripts/audio vs ephemeral WAL telemetry",
            chosen: "SQLite WAL privacy telemetry, no raw audio or transcripts persisted",
            outcome: "Compliant for student data; telemetry stays aggregate and ephemeral",
          },
        ],
      },
    },
    {
      type: "benchmarkBars",
      props: {
        title: "Retrieval & latency benchmarks",
        subtitle: "Nexi pipeline stage timings, CPU-only",
        unit: "ms",
        rows: [
          { label: "Deepgram Nova-3 STT", value: 120, displayValue: "~120 ms", note: "streaming STT over WebRTC" },
          { label: "BM25 retrieval", value: 1, displayValue: "<1 ms", note: "Okapi BM25 over 817 chunks" },
          { label: "Full retrieval + rerank", value: 340, displayValue: "~340 ms", note: "end-to-end retrieval/response", highlight: true },
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "Engineering Takeaways",
        items: [
          "Combining <strong>lexical Okapi BM25 (&lt;1 ms)</strong> with dense ChromaDB vectors via Reciprocal Rank Fusion (k=60) prevents exact clause codes from getting buried under generic semantic matches.",
          "<strong>Calibrated abstention beats prompt engineering:</strong> enforcing a hard cross-encoder cutoff (&lt; 3.564 returns NO_RESULTS) stops fabricated university policies before generation starts.",
          "<strong>Shipping lean on CPU:</strong> pinning <code>requirements-cpu.lock</code> eliminated gigabytes of unused CUDA dependencies and kept container deployments fast.",
        ],
      },
    },
  ],
} satisfies ProjectContent;