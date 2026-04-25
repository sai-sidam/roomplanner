import { z } from "zod";

const clientProfileSchema = z.object({
  householdSize: z.number().int().min(1).max(20).optional(),
  children: z.boolean().optional(),
  pets: z.boolean().optional(),
  seniors: z.boolean().optional(),
  workFromHome: z.boolean().optional(),
  hostingFrequency: z.enum(["low", "medium", "high"]).optional(),
  storagePriority: z.enum(["low", "medium", "high"]).optional(),
  maintenanceTolerance: z.enum(["low", "medium", "high"]).optional(),
  preferredStyles: z.array(z.string().min(1)).optional(),
  avoidStyles: z.array(z.string().min(1)).optional(),
  notes: z.string().optional(),
});

const roomMeasurementsSchema = z.object({
  lengthFt: z.number().positive(),
  widthFt: z.number().positive(),
  heightFt: z.number().positive().optional(),
  doors: z.number().int().min(0).max(8).optional(),
  windows: z.number().int().min(0).max(12).optional(),
  fixedElements: z.array(z.string().min(1)).optional(),
});

const catalogDocSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  content: z.string().min(1),
  tags: z.array(z.string().min(1)).optional(),
});

export const redesignInputSchema = z.object({
  roomImagePath: z.string().min(1),
  roomType: z.string().min(2),
  style: z.string().min(2),
  budgetTier: z.enum(["low", "mid", "high"]).default("mid"),
  colorPalette: z.string().default("warm neutrals"),
  mustKeep: z.string().optional(),
  mustRemove: z.string().optional(),
  functionalGoals: z.string().optional(),
  hardConstraints: z.string().optional(),
  strictness: z
    .enum(["strict_staging", "balanced_redesign", "creative_makeover"])
    .default("strict_staging"),
  variantCount: z.number().int().min(1).max(6).default(3),
  refineInstruction: z.string().min(2).optional(),
  clientProfile: clientProfileSchema.optional(),
  roomMeasurements: roomMeasurementsSchema.optional(),
  layoutDirection: z.string().optional(),
  projectName: z.string().optional(),
  selectedLayoutId: z.string().optional(),
  catalogDocs: z.array(catalogDocSchema).optional(),
});
