import type { ProjectComponentProps } from "../../features/projects/types";

export default {
  title: "Palm Vein Biometric Payment Terminal",
  theme: "dark",
  tags: ["python", "onnx", "fastapi", "mediapipe", "opencv", "react", "sqlite"],
  readTime: "8 min",
  source: "https://github.com/YEsh-DEV/vein-detection",
  description:
    "Edge-native sub-dermal palm-vein contactless authentication and payment terminal running entirely on Raspberry Pi 5 (ARM Cortex-A76 CPU, Picamera2 OV5647 NoIR + 850 nm NIR LEDs, zero cloud/GPU) in under 180 ms end-to-end. Pipeline: optimal NIR Bayer channel weighting, hand pre-screening, MediaPipe 21-landmark anatomical ROI normalization, AMPVNet (1.61M params) ONNX Runtime 512-D L2-normalized embedding, single-pass BLAS matrix-vector cosine match across 1,000+ templates in under 1 ms, FastAPI + SQLite WAL logging, React 18 kiosk terminal with 6-sample SCUT multi-height enrollment.",
  components: [
    {
      type: "metricsStrip",
      props: {
        title: "Key Metrics",
        items: [
          { label: "End-to-end latency", value: "<180 ms", detail: "Raspberry Pi 5, CPU-only" },
          { label: "Cosine match", value: "<1 ms", detail: "across 1,000+ templates" },
          { label: "Embedding dimension", value: "512-D", detail: "L2-normalized AMPVNet output" },
          { label: "AMPVNet params", value: "1.61M", detail: "lightweight CNN" },
          { label: "Enrollment samples", value: "6", detail: "SCUT multi-height, 20–40 cm" },
          { label: "Cloud/GPU", value: "0", detail: "entirely on-device" },
        ],
      },
    },
    {
      type: "text",
      props: {
        title: "The problem",
        text:
          "Contactless payment terminals authenticate with cards or phones, which can be lost, stolen, or cloned. Sub-dermal palm-vein patterns are hard to spoof but existing systems need GPUs and cloud round-trips. I built a fully edge-native terminal on Raspberry Pi 5 with a Picamera2 NoIR camera and 850 nm NIR LEDs — no cloud, no GPU — that captures, normalizes, embeds, and matches a palm vein in under 180 ms.",
      },
    },
    {
      type: "architectureFlow",
      props: {
        title: "Palm-vein authentication pipeline",
        subtitle: "NIR capture → ROI normalization → AMPVNet embedding → BLAS cosine match",
        nodes: [
          { id: "camera", title: "Picamera2 OV5647 NoIR + 850 nm NIR", layer: "Capture", detail: "Raspberry Pi 5, NIR illumination", metric: "850 nm" },
          { id: "bayer", title: "NIR Bayer channel weighting", layer: "Preprocess", detail: "0.60R + 0.20G + 0.20B optimal weighting", metric: "NIR" },
          { id: "prescreen", title: "Hand pre-screening", layer: "Preprocess", detail: "20–62% occupancy gate rejects empty frames", metric: "20–62%" },
          { id: "roi", title: "MediaPipe 21-landmark ROI", layer: "Normalize", detail: "Pv1/Pv2 knuckle-valley normalization; left hand mirrored to canonical right", metric: "21 landmarks" },
          { id: "clahe", title: "CLAHE patch", layer: "Normalize", detail: "128x128 CLAHE patch, tuned grid", metric: "128x128" },
          { id: "ampvnet", title: "AMPVNet (1.61M params)", layer: "Embed", detail: "ONNX Runtime 512-D L2-normalized embedding", metric: "512-D" },
          { id: "match", title: "BLAS matrix-vector cosine", layer: "Match", detail: "S = M @ p, under 1 ms across 1,000+ templates", metric: "<1 ms" },
          { id: "kiosk", title: "React 18 kiosk terminal", layer: "UI", detail: "6-sample SCUT multi-height enrollment (20–40 cm)", metric: "React 18" },
          { id: "db", title: "FastAPI + SQLite WAL", layer: "Log", detail: "Enrollment and match audit log", metric: "SQLite WAL" },
        ],
        flows: [
          { from: "camera", to: "bayer", label: "NIR frame" },
          { from: "bayer", to: "prescreen", label: "occupancy gate" },
          { from: "prescreen", to: "roi", label: "hand region" },
          { from: "roi", to: "clahe", label: "normalized patch" },
          { from: "clahe", to: "ampvnet", label: "128x128 input" },
          { from: "ampvnet", to: "match", label: "512-D embedding" },
          { from: "match", to: "kiosk", label: "accept/reject" },
          { from: "kiosk", to: "db", label: "audit log" },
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
            id: "PV-001",
            severity: "high",
            issue: "Pink NoIR tint washed out vein contrast",
            symptom: "Captured frames had a pink cast; vein patterns were faint and embeddings were noisy.",
            rootCause: "Exposure too high (6000 µs) let visible light leak through the NoIR filter, and the percentile/gamma settings flattened contrast.",
            fix: "Ran exposure sweeps (6000 µs → 4000 µs → 2500 µs), tightened percentile (93 → 88), applied gamma darkening, and tuned the CLAHE grid.",
            verifiedBy: "Vein contrast visible on Pi 5 frames; embedding quality stabilized",
          },
          {
            id: "PV-002",
            severity: "critical",
            issue: "False accepts at low match threshold",
            symptom: "Different palms matched each other; threshold too permissive.",
            rootCause: "MATCH_THRESHOLD at 0.45 accepted near-miss embeddings.",
            fix: "Tightened MATCH_THRESHOLD (0.45 → 0.75) for zero false-accept safety.",
            verifiedBy: "Zero false-accepts across template set after threshold change",
          },
          {
            id: "PV-003",
            severity: "medium",
            issue: "hand_landmarker.task lost to git clean",
            symptom: "MediaPipe model file disappeared after git clean, breaking local runs and obscuring diagnostics.",
            rootCause: "The task file was untracked/ignored so git clean removed it.",
            fix: "Tracked hand_landmarker.task in git so it survives git clean and diagnostics remain reproducible.",
            verifiedBy: "Model file present after git clean; pipeline runs end-to-end",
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
            challenge: "Compute target",
            options: "Cloud GPU vs edge CPU",
            chosen: "Raspberry Pi 5 ARM Cortex-A76 CPU, zero GPU/cloud",
            outcome: "Sub-180 ms end-to-end on-device; no network dependency or cloud cost",
          },
          {
            challenge: "Embedding model",
            options: "ResNet-50 vs custom lightweight AMPVNet",
            chosen: "AMPVNet (1.61M params) ONNX Runtime",
            outcome: "512-D L2-normalized embedding small enough for Pi 5; BLAS cosine match under 1 ms",
          },
          {
            challenge: "Match algorithm",
            options: "Approximate ANN index vs single-pass BLAS",
            chosen: "Single-pass BLAS S = M @ p",
            outcome: "Under 1 ms across 1,000+ templates; no index build or memory overhead",
          },
        ],
      },
    },
    {
      type: "benchmarkBars",
      props: {
        title: "Palm-vein benchmarks",
        subtitle: "Raspberry Pi 5, CPU-only",
        unit: "ms",
        rows: [
          { label: "End-to-end", value: 180, displayValue: "<180 ms", note: "capture → match → decision" },
          { label: "Cosine match (1,000+ templates)", value: 1, displayValue: "<1 ms", note: "single-pass BLAS" },
        ],
      },
    },
  ],
} as const satisfies ProjectComponentProps;