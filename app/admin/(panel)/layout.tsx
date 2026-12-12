import type { Metadata } from "next";
import { Shell } from "@/components/admin/Shell";
import { requireUser } from "@/lib/server/auth";
import { getMessages } from "@/lib/server/content";
import { logoutAction } from "../actions";

export const metadata: Metadata = {
  title: { absolute: "Seadrift dashboard" },
  robots: { index: false, follow: false },
};

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = getMessages().filter((message) => message.status === "new").length;
  return (
    <Shell name={user.name || user.email} isOwner={user.role === "owner"} unread={unread} signOut={logoutAction}>
      {children}
    </Shell>
  );
}
