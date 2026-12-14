import type { ProjectContent } from "../../types";

export default {
  title: "Palm Vein Biometric Payment System",
  theme: "dark",
  tags: ["python", "onnx", "fastapi", "mediapipe", "opencv", "react", "sqlite"],
  videoBorder: false,
  source: "https://github.com/YEsh-DEV/vein-detection",
  description:
    "Engineered an edge-native palm-vein authentication terminal verifying sub-dermal vascular patterns via 850nm near-infrared imaging on Raspberry Pi 5 with zero cloud or GPU dependency in under 180 ms end-to-end.<br/><br/>Designed AMPVNet (a lightweight 1.61M-parameter CNN encoding 512-D embeddings via ONNX Runtime) matched through sub-millisecond in-memory cosine search across 1,000 users, exposed via FastAPI and a React kiosk terminal.",
  components: [],
} as const satisfies ProjectContent;
