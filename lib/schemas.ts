export const roomAnalysisSchema = {
  type: "object",
  additionalProperties: false,
  required: ["room_type", "summary", "problems", "zones", "cleanup_steps", "storage_items", "layout", "rules"],
  properties: {
    room_type: {
      type: "string",
      enum: ["desk", "living", "closet", "bedroom", "kitchen", "other"]
    },
    summary: { type: "string" },
    problems: {
      type: "array",
      maxItems: 5,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["type", "label", "severity", "evidence", "action"],
        properties: {
          type: {
            type: "string",
            enum: [
              "temporary_storage",
              "no_fixed_place",
              "blocked_flow",
              "visible_clutter",
              "mixed_categories",
              "insufficient_storage",
              "laundry_overlap",
              "cable_clutter",
              "other"
            ]
          },
          label: { type: "string" },
          severity: { type: "integer", minimum: 1, maximum: 5 },
          evidence: { type: "string" },
          action: { type: "string" }
        }
      }
    },
    zones: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "location", "purpose", "recommendation"],
        properties: {
          name: { type: "string" },
          location: { type: "string" },
          purpose: { type: "string" },
          recommendation: { type: "string" }
        }
      }
    },
    cleanup_steps: {
      type: "array",
      minItems: 3,
      maxItems: 8,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["order", "title", "description", "estimated_minutes", "priority"],
        properties: {
          order: { type: "integer" },
          title: { type: "string" },
          description: { type: "string" },
          estimated_minutes: { type: "integer", minimum: 3, maximum: 20 },
          priority: { type: "string", enum: ["high", "medium", "low"] }
        }
      }
    },
    storage_items: {
      type: "array",
      maxItems: 6,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "quantity", "purpose", "priority", "placement"],
        properties: {
          name: { type: "string" },
          quantity: { type: "integer", minimum: 1, maximum: 6 },
          purpose: { type: "string" },
          priority: { type: "string", enum: ["must", "nice_to_have"] },
          placement: { type: "string" }
        }
      }
    },
    layout: {
      type: "object",
      additionalProperties: false,
      required: ["concept", "description", "zones"],
      properties: {
        concept: { type: "string" },
        description: { type: "string" },
        zones: {
          type: "array",
          items: { type: "string" }
        }
      }
    },
    rules: {
      type: "array",
      minItems: 3,
      maxItems: 6,
      items: { type: "string" }
    }
  }
} as const;
