import type { Props as ImageTextProps } from "./components/ImageText.vue";
import type { Props as TextProps } from "./components/Text.vue";
import type { Props as ListProps } from "./components/List.vue";
import type { Props as MediaProps } from "./components/Media.vue";

export interface MetricItem {
  label: string;
  value: string;
  detail?: string;
}

export interface MetricsStripProps {
  title?: string;
  items: MetricItem[];
}

export interface ArchitectureNode {
  id: string;
  title: string;
  layer: string;
  detail: string;
  metric?: string;
}

export interface ArchitectureFlowEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ArchitectureFlowProps {
  title: string;
  subtitle?: string;
  nodes: ArchitectureNode[];
  flows: ArchitectureFlowEdge[];
}

export interface IncidentEntry {
  id: string;
  severity: "critical" | "high" | "medium";
  issue: string;
  symptom: string;
  rootCause: string;
  fix: string;
  verifiedBy: string;
}

export interface IncidentLogProps {
  title: string;
  subtitle?: string;
  entries: IncidentEntry[];
}

export interface DecisionEntry {
  challenge: string;
  options: string;
  chosen: string;
  outcome: string;
}

export interface DecisionGridProps {
  title: string;
  decisions: DecisionEntry[];
}

export interface BenchmarkRow {
  label: string;
  value: number;
  displayValue: string;
  note?: string;
  highlight?: boolean;
}

export interface BenchmarkBarsProps {
  title: string;
  subtitle?: string;
  unit: string;
  rows: BenchmarkRow[];
}

export interface ProjectComponents {
  imageText: ImageTextProps;
  text: TextProps;
  list: ListProps;
  media: Omit<MediaProps, "index">;
  metricsStrip: MetricsStripProps;
  architectureFlow: ArchitectureFlowProps;
  incidentLog: IncidentLogProps;
  decisionGrid: DecisionGridProps;
  benchmarkBars: BenchmarkBarsProps;
}

export type ProjectComponent = {
  [K in keyof ProjectComponents]: {
    type: K;
    props: ProjectComponents[K];
  };
}[keyof ProjectComponents];

type ProjectComponentMap<K extends keyof ProjectComponents> = {
  type: K;
  props: ProjectComponents[K];
};

export type ProjectComponentProps = ProjectComponentMap<keyof ProjectComponents>;
