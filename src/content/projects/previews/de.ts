import thumbnailCubeWar from "../../../assets/thumbnails/cubewar.webp";
import thumbnailQuibbo from "../../../assets/thumbnails/quibbo.webp";
//import thumbnailParticles from "../../../assets/thumbnails/particles.webp";
import thumbnailPokedex from "../../../assets/thumbnails/pokedex.webp";
import thumbnailSharkie from "../../../assets/thumbnails/sharkie.webp";
import thumbnailStreakon from "../../../assets/thumbnails/streakon.webp";

import type { ProjectPreview } from "../../types";

export default [
  {
    title: "Nexi",
    slug: "streakon",
    thumbnail: thumbnailStreakon,
    description: "RAG-based Voice Agent",
  },
  {
    title: "Weather Podcast",
    slug: "cubewar",
    thumbnail: thumbnailCubeWar,
    description: "Real-time weather application",
  },
  {
    title: "Hunger",
    slug: "quibbo",
    thumbnail: thumbnailQuibbo,
    description: "Modern Food Platform",
  },
  {
    title: "NACC",
    slug: "sharkie",
    thumbnail: thumbnailSharkie,
    description: "Tournament Predictions",
  },
  /**  {
    title: "WebGL Partikel",
    slug: "particles",
    thumbnail: thumbnailParticles,
    description: "Dynamische 3D Partikel",
  }, */
  {
    title: "Churn Prediction",
    slug: "pokedex",
    thumbnail: thumbnailPokedex,
    description: "Churn classification model",
  },
] as const satisfies ProjectPreview[];
