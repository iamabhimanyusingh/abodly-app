import { type Property, type Unit } from "@/lib/schemas";

export const PROPERTY_TYPES = ["residential", "commercial", "mixed"] as const;
export const PROPERTY_FILTER_OPTIONS = ["all", ...PROPERTY_TYPES] as const;
export const UNIT_STATUSES = ["vacant", "occupied", "maintenance"] as const;

export const PROPERTY_LABELS = {
  PAGE_TITLE: "Properties & Units",
  LOADING: "Loading properties and units...",
  ADD_PROPERTY: "Add property",
  EDIT_PROPERTY: "Edit property",
  CREATE_PROPERTY: "Create property",
  ADD_UNIT: "Add unit",
  EDIT_UNIT: "Edit unit",
  CREATE_UNIT: "Create unit",
  TOTAL_PROPERTIES: "Total Properties",
  TOTAL_UNITS: "Total Units",
  OCCUPANCY_RATE: "Occupancy Rate",
  AVG_MONTHLY_RENT: "Avg. Monthly Rent",
  EMPTY_PROPERTIES_TITLE: "No properties found",
  EMPTY_PROPERTIES_DESC:
    "Add your first building or complex to start tracking units and leases.",
  EMPTY_UNITS_TITLE: "No units yet",
  EMPTY_UNITS_DESC: "Add rentable units inside your properties.",
  VIEW_DETAILS: "View details & units →",
} as const;

export const INITIAL_PROPERTY_FORM = {
  name: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "India",
  property_type: "residential" as Property["property_type"],
  total_units: 0,
};

export const INITIAL_UNIT_FORM = {
  property: "",
  unit_number: "",
  floor: "",
  bedrooms: 1,
  bathrooms: 1,
  area_sqft: "",
  monthly_rent: "",
  deposit_amount: "0",
  status: "vacant" as Unit["status"],
};
