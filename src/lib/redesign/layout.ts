import { LayoutOption, RedesignInput } from "./types";

export function generateLayoutOptions(input: RedesignInput): LayoutOption[] {
  const isCompact =
    !!input.roomMeasurements &&
    input.roomMeasurements.lengthFt * input.roomMeasurements.widthFt < 180;

  return [
    {
      id: "layout_conversation_anchor",
      name: "Conversation Anchor",
      description:
        "Primary seating cluster around the focal wall with clear circulation behind seating.",
      circulationNotes: [
        isCompact
          ? "Keep minimum 2.5ft walkway around primary seating."
          : "Target 3ft walkway around primary seating.",
        "Avoid blocking window and door swing paths.",
      ],
      anchorFurniture: ["Primary sofa", "Coffee table", "Accent chairs"],
    },
    {
      id: "layout_storage_first",
      name: "Storage First",
      description:
        "Perimeter storage and clean center zone to maximize openness and daily functionality.",
      circulationNotes: [
        "Consolidate storage into one wall to reduce clutter.",
        "Keep frequently used routes fully unobstructed.",
      ],
      anchorFurniture: ["Media/storage unit", "Slim seating", "Hidden storage ottoman"],
    },
    {
      id: "layout_hybrid_work_lounge",
      name: "Hybrid Work + Lounge",
      description:
        "Blends lounge comfort with a compact productivity corner while preserving visual calm.",
      circulationNotes: [
        "Separate task zone from leisure zone with lighting, not bulky partitions.",
        "Maintain cable-safe paths and ergonomic seating clearances.",
      ],
      anchorFurniture: ["Compact desk/console", "Lounge seating", "Task chair"],
    },
  ];
}
