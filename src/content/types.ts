import { projectIds } from "./projects/index";

import type { TagVariant } from "../components/tagVariants";
import type { ProjectComponent } from "../features/projects/types";

export type ProjectId = (typeof projectIds)[number];

export interface ProjectContent {
  title: string;
  subtitle?: string;
  theme: "light" | "dark";
  tags: TagVariant[];
  readTime?: string;
  role?: string;
  timeline?: string;
  description?: string;
  videoBorder?: boolean;
  live?: string;
  source?: string;
  components?: ProjectComponent[];
}

export interface SkillContent {
  name: string;
  bullets: string[];
}

export interface ProjectVisualSnapshot {
  eyebrow: string;
  badge: string;
  steps: string[];
  metrics: { label: string; value: string }[];
}

export interface ProjectPreview {
  title: string;
  slug: string;
  thumbnail?: string;
  description: string;
  skills?: TagVariant[];
  liveUrl?: string;
  sourceUrl?: string;
  tagline?: string;
  readTime?: string;
  visual?: ProjectVisualSnapshot;
}
