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
    title: "Upcoming Project",
    slug: "beta",
    thumbnail: thumbnailPlaceholder,
    description: "Project details coming soon",
  },
  {
    title: "Upcoming Project",
    slug: "gamma",
    thumbnail: thumbnailPlaceholder,
    description: "Project details coming soon",
  },
  {
    title: "Upcoming Project",
    slug: "delta",
    thumbnail: thumbnailPlaceholder,
    description: "Project details coming soon",
  },
] as const satisfies ProjectPreview[];
