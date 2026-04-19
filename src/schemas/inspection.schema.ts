import { z } from "zod";

export const TemplateFieldSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(["text", "number", "boolean", "select", "photo", "signature"]),
  required: z.boolean(),
  options: z.array(z.string()).optional(),
  logic: z.record(z.unknown()).optional(),
});

export const TemplateSectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  fields: z.array(TemplateFieldSchema),
});

export const TemplateDefinitionSchema = z.object({
  sections: z.array(TemplateSectionSchema),
  version: z.string(),
});

export const TemplateSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  category: z.string().min(1),
  json_data: TemplateDefinitionSchema,
  is_public: z.boolean(),
  created_by: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const PhotoSchema = z.object({
  id: z.string(),
  inspection_id: z.string(),
  field_key: z.string(),
  storage_path: z.string(),
  hash: z.string(),
  uploaded_by: z.string(),
  timestamp: z.string(),
});

export const InspectionDataSchema = z.object({
  results: z.record(z.unknown()),
  notes: z.string(),
  metadata: z.object({
    device: z.string(),
    appVersion: z.string(),
    offlineCreated: z.boolean(),
    traceId: z.string(),
  }),
});

export const InspectionSchema = z.object({
  id: z.string(),
  template_id: z.string(),
  user_id: z.string(),
  data: InspectionDataSchema,
  status: z.enum(["draft", "in_progress", "completed"]),
  report_hash: z.string().nullable(),
  inspector_name: z.string().nullable(),
  signature: z.string().nullable(),
  pdf_url: z.string().nullable(),
  evaluation: z.unknown().nullable(),
  completed_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const ArgusEvaluationSchema = z.object({
  score: z.number().min(0).max(1),
  riskLevel: z.enum(["low", "medium", "high"]),
  flags: z
    .array(
      z.object({
        field: z.string(),
        severity: z.enum(["low", "medium", "high"]),
        reason: z.string(),
      })
    )
    .optional()
    .default([]),
  recommendations: z.array(z.string()),
  summary: z.string(),
  findings: z
    .array(
      z.object({
        field: z.string(),
        severity: z.enum(["CRITICAL", "MODERATE", "MINOR"]),
        note: z.string(),
      })
    )
    .optional()
    .default([]),
});

export type TemplateField = z.infer<typeof TemplateFieldSchema>;
export type TemplateSection = z.infer<typeof TemplateSectionSchema>;
export type TemplateDefinition = z.infer<typeof TemplateDefinitionSchema>;
export type Template = z.infer<typeof TemplateSchema>;
export type Photo = z.infer<typeof PhotoSchema>;
export type InspectionData = z.infer<typeof InspectionDataSchema>;
export type Inspection = z.infer<typeof InspectionSchema>;
export type ArgusEvaluation = z.infer<typeof ArgusEvaluationSchema>;
