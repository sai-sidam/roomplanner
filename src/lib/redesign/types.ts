export type BudgetTier = "low" | "mid" | "high";

export type StrictnessMode =
  | "strict_staging"
  | "balanced_redesign"
  | "creative_makeover";

export type ClientProfile = {
  householdSize?: number;
  children?: boolean;
  pets?: boolean;
  seniors?: boolean;
  workFromHome?: boolean;
  hostingFrequency?: "low" | "medium" | "high";
  storagePriority?: "low" | "medium" | "high";
  maintenanceTolerance?: "low" | "medium" | "high";
  preferredStyles?: string[];
  avoidStyles?: string[];
  notes?: string;
};

export type RoomMeasurements = {
  lengthFt: number;
  widthFt: number;
  heightFt?: number;
  doors?: number;
  windows?: number;
  fixedElements?: string[];
};

export type CatalogDoc = {
  id: string;
  title: string;
  content: string;
  tags?: string[];
};

export type LayoutOption = {
  id: string;
  name: string;
  description: string;
  circulationNotes: string[];
  anchorFurniture: string[];
};

export type BoqItem = {
  category: string;
  item: string;
  priority: "essential" | "optional";
  estimatedCostInrRange: string;
  notes: string;
};

export type BudgetPlan = {
  budgetTier: BudgetTier;
  totalAssumedInrRange: string;
  categoryAllocations: Array<{ category: string; percentage: number }>;
  boq: BoqItem[];
};

export type TechnicalPackage = {
  lightingPlan: string[];
  electricalPoints: string[];
  carpentryNotes: string[];
};

export type RedesignInput = {
  roomImagePath: string;
  roomType: string;
  style: string;
  budgetTier: BudgetTier;
  colorPalette: string;
  mustKeep?: string;
  mustRemove?: string;
  functionalGoals?: string;
  hardConstraints?: string;
  strictness: StrictnessMode;
  variantCount: number;
  refineInstruction?: string;
  clientProfile?: ClientProfile;
  roomMeasurements?: RoomMeasurements;
  layoutDirection?: string;
  projectName?: string;
  selectedLayoutId?: string;
  catalogDocs?: CatalogDoc[];
};

export type RuntimeConfig = {
  apiKey: string;
  imageModel: string;
  outputDir: string;
};

export type GeneratedVariant = {
  variantIndex: number;
  prompt: string;
  outputPath: string;
  mimeType: string;
  acceptance: AcceptanceScore;
};

export type AcceptanceScore = {
  total: number;
  geometryPreservation: number;
  styleAdherence: number;
  budgetAlignment: number;
  functionalFit: number;
  layoutFeasibility: number;
  notes: string[];
};
