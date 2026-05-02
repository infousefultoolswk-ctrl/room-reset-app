export type RoomType = "auto" | "desk" | "living" | "closet" | "bedroom" | "kitchen" | "other";
export type DetectedRoomType = Exclude<RoomType, "auto">;
export type Goal = "cleanup" | "storage" | "layout" | "ideal_image" | "all";

export type ProblemType =
  | "temporary_storage"
  | "no_fixed_place"
  | "blocked_flow"
  | "visible_clutter"
  | "mixed_categories"
  | "insufficient_storage"
  | "laundry_overlap"
  | "cable_clutter"
  | "other";

export type Priority = "high" | "medium" | "low";
export type StoragePriority = "must" | "nice_to_have";

export interface RoomProblem {
  type: ProblemType;
  label: string;
  severity: number;
  evidence: string;
  action: string;
}

export interface RoomZone {
  name: string;
  location: string;
  purpose: string;
  recommendation: string;
}

export interface CleanupStep {
  id: string;
  order: number;
  title: string;
  description: string;
  estimated_minutes: number;
  priority: Priority;
  completed: boolean;
  completedAt?: string | null;
}

export interface StorageItem {
  name: string;
  quantity: number;
  purpose: string;
  priority: StoragePriority;
  placement: string;
}

export interface RoomLayout {
  concept: string;
  description: string;
  zones: string[];
}

export interface RoomAnalysisResult {
  room_type: DetectedRoomType;
  summary: string;
  problems: RoomProblem[];
  zones: RoomZone[];
  cleanup_steps: CleanupStep[];
  storage_items: StorageItem[];
  layout: RoomLayout;
  rules: string[];
}

export interface StoredAnalysis {
  analysisId: string;
  roomType: DetectedRoomType;
  title: string;
  imageUrls: string[];
  result: RoomAnalysisResult;
  status: "processing" | "completed" | "failed";
  idealImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
