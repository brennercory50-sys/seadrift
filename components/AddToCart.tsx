"use client";

import { useSiteData } from "./SiteData";
import styles from "./cart.module.css";

export function AddToCart({ name, variant, disabled }: {
  itemId: string;
  name: string;
  variant?: string;
  disabled?: boolean;
  label?: string;
}) {
  const { settings } = useSiteData();
  if (disabled) return null;
  return <a className={styles.addBtn} href={settings.tel} aria-label={`Call to order ${variant ? `${name}, ${variant}` : name}`}>Call</a>;
}
