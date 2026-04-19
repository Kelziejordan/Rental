import type { Template } from "@/types/database";

const NOW = "2026-01-01T00:00:00.000Z";

export const MOVE_OUT_TEMPLATE: Template = {
  id: "builtin-moveout-v1",
  name: "Move-Out Inspection",
  category: "Residential",
  is_public: true,
  created_by: "system",
  created_at: NOW,
  updated_at: NOW,
  json_data: {
    version: "1.0",
    sections: [
      {
        id: "entry",
        title: "Entry & Hallways",
        fields: [
          { key: "entry_walls", label: "Walls", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "entry_floors", label: "Floors", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "entry_ceiling", label: "Ceiling", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "entry_doors", label: "Doors & Hardware", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "entry_lights", label: "Lighting Functional", type: "boolean", required: true },
          { key: "entry_notes", label: "Damage Notes", type: "text", required: false },
          { key: "entry_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "living",
        title: "Living Room",
        fields: [
          { key: "living_walls", label: "Walls", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "living_floors", label: "Floors / Carpet", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "living_ceiling", label: "Ceiling", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "living_windows", label: "Windows & Screens", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "living_blinds", label: "Blinds / Curtains", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "living_lights", label: "Lighting Functional", type: "boolean", required: true },
          { key: "living_outlets", label: "Outlets & Switches Functional", type: "boolean", required: true },
          { key: "living_notes", label: "Damage Notes", type: "text", required: false },
          { key: "living_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "kitchen",
        title: "Kitchen",
        fields: [
          { key: "kitchen_walls", label: "Walls", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "kitchen_floors", label: "Floors", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "kitchen_ceiling", label: "Ceiling", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "kitchen_cabinets", label: "Cabinets & Hardware", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "kitchen_counters", label: "Countertops", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "kitchen_sink", label: "Sink & Faucet", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "kitchen_dishwasher", label: "Dishwasher", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "kitchen_stove", label: "Stove / Range", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "kitchen_fridge", label: "Refrigerator", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "kitchen_exhaust", label: "Exhaust Fan Functional", type: "boolean", required: false },
          { key: "kitchen_water_damage", label: "Water Damage Present", type: "boolean", required: true },
          { key: "kitchen_notes", label: "Damage Notes", type: "text", required: false },
          { key: "kitchen_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "bathroom1",
        title: "Bathroom",
        fields: [
          { key: "bath1_walls", label: "Walls & Tile", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "bath1_floors", label: "Floors", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "bath1_ceiling", label: "Ceiling", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "bath1_toilet", label: "Toilet", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "bath1_tub_shower", label: "Tub / Shower", type: "select", required: true, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "bath1_vanity", label: "Vanity & Sink", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "bath1_exhaust", label: "Exhaust Fan Functional", type: "boolean", required: false },
          { key: "bath1_mold", label: "Mold / Mildew Present", type: "boolean", required: true },
          { key: "bath1_water_damage", label: "Water Damage Present", type: "boolean", required: true },
          { key: "bath1_notes", label: "Notes", type: "text", required: false },
          { key: "bath1_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "bedroom1",
        title: "Primary Bedroom",
        fields: [
          { key: "bed1_walls", label: "Walls", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "bed1_floors", label: "Floors / Carpet", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "bed1_ceiling", label: "Ceiling", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "bed1_windows", label: "Windows & Screens", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "bed1_closet", label: "Closet", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "bed1_lights", label: "Lighting Functional", type: "boolean", required: true },
          { key: "bed1_notes", label: "Damage Notes", type: "text", required: false },
          { key: "bed1_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "bedroom2",
        title: "Second Bedroom",
        fields: [
          { key: "bed2_walls", label: "Walls", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "bed2_floors", label: "Floors / Carpet", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "bed2_ceiling", label: "Ceiling", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "bed2_windows", label: "Windows & Screens", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "bed2_lights", label: "Lighting Functional", type: "boolean", required: false },
          { key: "bed2_notes", label: "Damage Notes", type: "text", required: false },
          { key: "bed2_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "utility",
        title: "Utility & Mechanical",
        fields: [
          { key: "util_hvac", label: "HVAC / Furnace", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "util_water_heater", label: "Water Heater", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "util_laundry", label: "Laundry Connections", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "util_smoke_detectors", label: "Smoke Detectors Functional", type: "boolean", required: true },
          { key: "util_co_detectors", label: "CO Detectors Functional", type: "boolean", required: false },
          { key: "util_notes", label: "Notes", type: "text", required: false },
          { key: "util_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "final",
        title: "Final Check",
        fields: [
          { key: "final_keys_returned", label: "All Keys Returned", type: "boolean", required: true },
          { key: "final_unit_clean", label: "Unit Professionally Cleaned", type: "boolean", required: true },
          { key: "final_overall", label: "Overall Unit Condition", type: "select", required: true, options: ["Excellent", "Good", "Fair", "Poor"] },
          { key: "final_tenant_present", label: "Tenant Present During Inspection", type: "boolean", required: false },
          { key: "final_inspector_name", label: "Inspector Name", type: "text", required: true },
          { key: "final_notes", label: "Final Notes / Additional Observations", type: "text", required: false },
          { key: "final_photos", label: "Additional Photos", type: "photo", required: false },
        ],
      },
    ],
  },
};

export const QUICK_CHECK_TEMPLATE: Template = {
  id: "builtin-quickcheck-v1",
  name: "Quick Property Check",
  category: "Residential",
  is_public: true,
  created_by: "system",
  created_at: NOW,
  updated_at: NOW,
  json_data: {
    version: "1.0",
    sections: [
      {
        id: "exterior",
        title: "Exterior",
        fields: [
          { key: "ext_foundation", label: "Foundation / Structure", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "ext_roof", label: "Roof / Gutters", type: "select", required: true, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "ext_siding", label: "Siding / Exterior Walls", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "ext_entry", label: "Entry Doors & Locks", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "ext_notes", label: "Notes", type: "text", required: false },
          { key: "ext_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "interior",
        title: "Interior — General",
        fields: [
          { key: "int_walls", label: "Walls — Overall", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "int_floors", label: "Floors — Overall", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "int_ceilings", label: "Ceilings — Overall", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "int_windows", label: "Windows — Overall", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "int_water_damage", label: "Any Water Damage", type: "boolean", required: true },
          { key: "int_mold", label: "Any Mold / Mildew", type: "boolean", required: true },
          { key: "int_notes", label: "Notes", type: "text", required: false },
          { key: "int_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "systems",
        title: "Building Systems",
        fields: [
          { key: "sys_electrical", label: "Electrical", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "sys_plumbing", label: "Plumbing", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "sys_hvac", label: "HVAC", type: "select", required: true, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "sys_smoke", label: "Smoke Detectors Functional", type: "boolean", required: true },
          { key: "sys_notes", label: "Notes", type: "text", required: false },
          { key: "sys_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "summary",
        title: "Inspector Summary",
        fields: [
          { key: "sum_overall", label: "Overall Property Condition", type: "select", required: true, options: ["Excellent", "Good", "Fair", "Poor"] },
          { key: "sum_urgent_repairs", label: "Urgent Repairs Needed", type: "boolean", required: true },
          { key: "sum_inspector", label: "Inspector Name", type: "text", required: true },
          { key: "sum_notes", label: "Summary Notes", type: "text", required: false },
          { key: "sum_photos", label: "Photos", type: "photo", required: false },
        ],
      },
    ],
  },
};

export const COMMERCIAL_TEMPLATE: Template = {
  id: "builtin-commercial-v1",
  name: "Commercial Unit Inspection",
  category: "Commercial",
  is_public: true,
  created_by: "system",
  created_at: NOW,
  updated_at: NOW,
  json_data: {
    version: "1.0",
    sections: [
      {
        id: "exterior",
        title: "Exterior & Common Areas",
        fields: [
          { key: "com_ext_structure", label: "Structure / Foundation", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "com_ext_parking", label: "Parking Area", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "com_ext_signage", label: "Signage / Facade", type: "select", required: false, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "com_ext_accessibility", label: "Accessibility Compliance", type: "boolean", required: true },
          { key: "com_ext_notes", label: "Notes", type: "text", required: false },
          { key: "com_ext_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "unit",
        title: "Unit Interior",
        fields: [
          { key: "com_walls", label: "Walls", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "com_floors", label: "Floors", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "com_ceiling", label: "Ceiling / Tiles", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "com_lighting", label: "Lighting System", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "com_hvac", label: "HVAC", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "com_plumbing", label: "Plumbing", type: "select", required: true, options: ["Good", "Fair", "Poor", "N/A"] },
          { key: "com_electrical", label: "Electrical Panel", type: "select", required: true, options: ["Good", "Fair", "Poor"] },
          { key: "com_water_damage", label: "Water Damage Present", type: "boolean", required: true },
          { key: "com_notes", label: "Notes", type: "text", required: false },
          { key: "com_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "compliance",
        title: "Safety & Compliance",
        fields: [
          { key: "comp_fire_extinguisher", label: "Fire Extinguisher Present & Tagged", type: "boolean", required: true },
          { key: "comp_smoke_detectors", label: "Smoke Detectors Functional", type: "boolean", required: true },
          { key: "comp_emergency_exits", label: "Emergency Exits Clear", type: "boolean", required: true },
          { key: "comp_notes", label: "Notes", type: "text", required: false },
          { key: "comp_photos", label: "Photos", type: "photo", required: false },
        ],
      },
      {
        id: "handover",
        title: "Handover",
        fields: [
          { key: "ho_keys", label: "Keys / Access Cards Returned", type: "boolean", required: true },
          { key: "ho_overall", label: "Overall Condition", type: "select", required: true, options: ["Excellent", "Good", "Fair", "Poor"] },
          { key: "ho_inspector", label: "Inspector Name", type: "text", required: true },
          { key: "ho_notes", label: "Final Notes", type: "text", required: false },
          { key: "ho_photos", label: "Photos", type: "photo", required: false },
        ],
      },
    ],
  },
};

export const TEMPLATES: Template[] = [
  MOVE_OUT_TEMPLATE,
  QUICK_CHECK_TEMPLATE,
  COMMERCIAL_TEMPLATE,
];

export function getTemplateById(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id);
}
