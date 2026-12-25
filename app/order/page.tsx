import { redirect } from "next/navigation";

// Unapproved commerce remains unavailable; preserve the old URL.
export default function DisabledCommercePage() { redirect("/menu"); }
