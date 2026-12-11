/**
 * Seadrift's facts in one place: contact details, hours, happy hour and
 * what's in the building. The pages and the structured data Google
 * reads both use these, so a change here reaches everywhere.
 */

export const SITE_URL = "https://www.seadriftobs.com";
export const NAME = "Seadrift Sports Bar & Grill";

export const PHONE = "386-333-9786";
export const TEL = "tel:+13863339786";
export const EMAIL = "seadriftobs@gmail.com";

export const ADDRESS = {
  street: "1368 Ocean Shore Blvd",
  city: "Ormond Beach",
  region: "FL",
  postalCode: "32176",
} as const;

export const DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=1368+Ocean+Shore+Blvd%2C+Ormond+Beach%2C+FL+32176";
export const MAP_URL =
  "https://www.google.com/maps?q=1368+Ocean+Shore+Blvd,+Ormond+Beach,+FL+32176";

export const FACEBOOK_URL = "https://www.facebook.com/seadriftsportsbarandgrill/";
export const INSTAGRAM_URL = "https://www.instagram.com/seadrift_obs/";

export const HOURS = {
  open: "11AM – 2AM",
  kitchen: "11AM – 1AM",
  lateKitchen: "1AM – 2AM",
} as const;

export const HAPPY_HOUR = {
  daily: "11AM – 7PM",
  sunday: "All day",
  draft: "$5",
  draftRegular: "$7",
} as const;

export const SCREENS = 42;
export const POOL_TABLES = 3;
export const DARTBOARDS = 4;
