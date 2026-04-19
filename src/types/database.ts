export type InspectionStatus = "draft" | "in_progress" | "completed";

export type RiskLevel = "low" | "medium" | "high";

export interface Template {
  id: string;
  name: string;
  category: string;
  json_data: TemplateDefinition;
  is_public: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface TemplateField {
  key: string;
  label: string;
  type: "text" | "number" | "boolean" | "select" | "photo" | "signature";
  required: boolean;
  options?: string[];
  logic?: Record<string, unknown>;
}

export interface TemplateSection {
  id: string;
  title: string;
  fields: TemplateField[];
}

export interface TemplateDefinition {
  sections: TemplateSection[];
  version: string;
}

export interface Photo {
  id: string;
  inspection_id: string;
  field_key: string;
  storage_path: string;
  hash: string;
  uploaded_by: string;
  timestamp: string;
}

export interface Inspection {
  id: string;
  template_id: string;
  user_id: string;
  data: InspectionData;
  status: InspectionStatus;
  report_hash: string | null;
  inspector_name: string | null;
  signature: string | null;
  pdf_url: string | null;
  evaluation: ArgusEvaluation | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  template?: Template;
  photos?: Photo[];
}

export interface InspectionData {
  results: Record<string, unknown>;
  notes: string;
  metadata: {
    device: string;
    appVersion: string;
    offlineCreated: boolean;
    traceId: string;
  };
}

export interface ArgusEvaluation {
  score: number;
  riskLevel: RiskLevel;
  flags: {
    field: string;
    severity: "low" | "medium" | "high";
    reason: string;
  }[];
  recommendations: string[];
  summary: string;
}

export interface Organization {
  id: string;
  name: string;
  plan: "trial" | "pro";
  trial_ends_at: string | null;
  created_at: string;
}
