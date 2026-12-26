"use client";

import { createContext, useContext } from "react";
import { DEFAULT_HOURS, DEFAULT_SETTINGS, DEFAULT_WEEK } from "@/lib/content/defaults";
import { buildConfig, type BarConfig } from "@/lib/content/program";
import type { Announcement, Tonight } from "@/lib/content/types";
import type { FoodCatalog } from "@/lib/catalog";

/*
 * The owner's content that the browser-side parts of the site need:
 * the hours and weekly program for the live clock, contact details,
 * tonight's post and the menu prices for the cart. The root layout
 * reads it from the content store and hands it down here.
 */

export type PublicSettings = {
  phone: string;
  tel: string;
  street: string;
  /** "Ormond Beach, FL 32176" */
  cityLine: string;
  directionsUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  orderOnlineUrl: string;
  showBartendersTonight: boolean;
  /** Page path to the owner's chosen background photo. */
  backdrops: Record<string, string>;
};

export type SiteData = {
  previewOnly: boolean;
  config: BarConfig;
  settings: PublicSettings;
  announcement: Announcement | null;
  tonight: Tonight | null;
  /** Bartender id to name, for tonight's post. */
  staffNames: Record<string, string>;
  food: FoodCatalog;
};

const fallback: SiteData = {
  previewOnly: false,
  config: buildConfig(DEFAULT_HOURS, DEFAULT_WEEK),
  settings: {
    phone: DEFAULT_SETTINGS.phone,
    tel: "tel:+13863339786",
    street: DEFAULT_SETTINGS.street,
    cityLine: `${DEFAULT_SETTINGS.city}, ${DEFAULT_SETTINGS.region} ${DEFAULT_SETTINGS.postalCode}`,
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=1368+Ocean+Shore+Blvd%2C+Ormond+Beach%2C+FL+32176",
    facebookUrl: DEFAULT_SETTINGS.facebookUrl,
    instagramUrl: DEFAULT_SETTINGS.instagramUrl,
    orderOnlineUrl: DEFAULT_SETTINGS.orderOnlineUrl,
    showBartendersTonight: false,
    backdrops: {},
  },
  announcement: null,
  tonight: null,
  staffNames: {},
  food: {},
};

const Context = createContext<SiteData>(fallback);

export function SiteDataProvider({ value, children }: { value: SiteData; children: React.ReactNode }) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useSiteData(): SiteData {
  return useContext(Context);
}

export function useBarConfig(): BarConfig {
  return useContext(Context).config;
}

export function useFoodCatalog(): FoodCatalog {
  return useContext(Context).food;
}
