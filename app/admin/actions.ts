"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  type ActionState,
  FieldError,
  date,
  done,
  email,
  fail,
  flag,
  optional,
  priceCents,
  text,
  time,
  url,
  weekdays,
} from "@/lib/admin/form";
import {
  DEFAULT_DRINKS,
  DEFAULT_HOURS,
  DEFAULT_MENU,
  DEFAULT_SETTINGS,
  DEFAULT_STAFF,
  DEFAULT_WEEK,
} from "@/lib/content/defaults";
import type {
  BarEvent,
  Closure,
  DatedSpecial,
  DayPlan,
  EventCategory,
  Hours,
  LeagueKey,
  MenuSectionDoc,
  Message,
  Photo,
  Role,
  Settings,
  SpecialLine,
  SportsSettings,
  StaffMember,
  Tonight,
  Weekday,
} from "@/lib/content/types";
import {
  type SessionUser,
  changePassword,
  createUser,
  login,
  logout,
  passwordProblem,
  removeUser,
  requireUser,
} from "@/lib/server/auth";
import { change, getHours, getMenu, getDrinks, getTonight, save, today } from "@/lib/server/content";
import { PhotoError, deletePhotoFile, storePhoto } from "@/lib/server/photos";
import { newId } from "@/lib/server/store";

/* ---------------------------------------------------------------
   Every change the dashboard can make. Each action checks who's
   signed in (and their role) before touching anything, validates the
   form, saves, records who did it and refreshes the public site.
---------------------------------------------------------------- */

type Handler = (user: SessionUser, form: FormData) => Promise<ActionState>;

function guarded(role: Role, handler: Handler) {
  return async (_state: ActionState, form: FormData): Promise<ActionState> => {
    const user = await requireUser(role);
    try {
      return await handler(user, form);
    } catch (error) {
      if (error instanceof FieldError || error instanceof PhotoError) return fail(error.message);
      if (error instanceof Error && error.message === "too-big") return fail("That photo is over 15 MB. Try a smaller one.");
      // Let Next handle its own redirects.
      if (error && typeof error === "object" && "digest" in error) throw error;
      console.error("[admin] action failed", error);
      return fail("That didn't save. Please try again.");
    }
  };
}

const who = (user: SessionUser) => user.name || user.email;

/* ---------- sign in / out ---------- */

export async function loginAction(_state: ActionState, form: FormData): Promise<ActionState> {
  const result = await login(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (!result.ok) return fail(result.error);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await logout();
  redirect("/admin/login");
}

/* ---------- tonight ---------- */

function specialLines(form: FormData, prefix: string): SpecialLine[] {
  const names = form.getAll(`${prefix}Name`).map(String);
  const details = form.getAll(`${prefix}Detail`).map(String);
  const prices = form.getAll(`${prefix}Price`).map(String);
  return names
    .map((name, i) => ({
      name: name.trim().slice(0, 80),
      detail: details[i]?.trim().slice(0, 160) || undefined,
      price: prices[i]?.trim().slice(0, 20) || undefined,
    }))
    .filter((line) => line.name);
}

export const saveTonight = guarded("staff", async (user, form) => {
  const entertainmentTitle = optional(form, "entTitle", { max: 80, label: "Entertainment" });
  const post: Tonight = {
    date: today(),
    headline: text(form, "headline", { max: 90, label: "Headline" }),
    note: optional(form, "note", { max: 400, label: "Note" }),
    foodSpecials: specialLines(form, "food"),
    drinkSpecials: specialLines(form, "drink"),
    entertainment: entertainmentTitle
      ? {
          title: entertainmentTitle,
          time: optional(form, "entTime", { max: 40 }),
          detail: optional(form, "entDetail", { max: 160 }),
        }
      : undefined,
    bartenders: form.getAll("bartenders").map(String).slice(0, 10),
  };
  if (!post.headline && !post.foodSpecials.length && !post.drinkSpecials.length && !post.entertainment && !post.note) {
    throw new FieldError("Add a headline, a special or entertainment first.");
  }
  await save("tonight", post, who(user), "Updated Tonight at Seadrift");
  return done("Posted. It shows on the website until 5 AM.");
});

export const clearTonight = guarded("staff", async (user) => {
  if (!getTonight()) return done("Nothing to clear.");
  await save("tonight", null, who(user), "Cleared Tonight at Seadrift");
  return done("Cleared.");
});

/* ---------- weekly schedule ---------- */

export const saveDay = guarded("owner", async (user, form) => {
  const day = Number(form.get("day")) as Weekday;
  if (!Number.isInteger(day) || day < 0 || day > 6) throw new FieldError("Unknown day.");
  const allTitle = text(form, "allTitle", { max: 60, label: "All-day title" });
  const nightTitle = text(form, "nightTitle", { max: 60, label: "Night title" });
  const lane = String(form.get("lane") ?? "kitchen");
  const timesTba = flag(form, "timesTba");
  const plan: DayPlan = {
    day,
    allDay: allTitle
      ? {
          title: allTitle,
          detail: optional(form, "allDetail", { max: 80 }),
          lane: lane === "allday" || lane === "none" ? lane : "kitchen",
        }
      : undefined,
    night: nightTitle
      ? {
          title: nightTitle,
          detail: optional(form, "nightDetail", { max: 80 }),
          start: timesTba ? undefined : time(form, "nightStart", { required: true, label: "Start time" }),
          end: timesTba ? undefined : time(form, "nightEnd", { label: "End time" }),
          timesTba: timesTba || undefined,
        }
      : undefined,
    freePool: flag(form, "freePool") || undefined,
    headline: optional(form, "headline", { max: 60 }),
    subline: optional(form, "subline", { max: 60 }),
  };
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  await change<DayPlan[]>("week", DEFAULT_WEEK, who(user), `Changed ${names[day]}'s schedule`, (week) => [
    ...week.filter((entry) => entry.day !== day),
    plan,
  ]);
  return done(`${names[day]} saved.`);
});

/* ---------- dated specials ---------- */

function readSpecial(form: FormData, id: string): DatedSpecial {
  const startDate = date(form, "startDate", { required: true, label: "Start date" })!;
  const endDate = date(form, "endDate", { label: "End date" }) ?? startDate;
  if (endDate < startDate) throw new FieldError("The end date is before the start date.");
  return {
    id,
    title: text(form, "title", { required: true, max: 80, label: "Name" }),
    detail: optional(form, "detail", { max: 200 }),
    price: optional(form, "price", { max: 20 }),
    kind: form.get("kind") === "drink" ? "drink" : "food",
    startDate,
    endDate,
  };
}

export const addSpecial = guarded("staff", async (user, form) => {
  const special = readSpecial(form, newId());
  await change<DatedSpecial[]>("specials", [], who(user), `Added special "${special.title}"`, (list) => [...list, special]);
  return done("Special added.");
});

export const updateSpecial = guarded("staff", async (user, form) => {
  const id = text(form, "id", { required: true });
  const special = readSpecial(form, id);
  await change<DatedSpecial[]>("specials", [], who(user), `Changed special "${special.title}"`, (list) =>
    list.map((entry) => (entry.id === id ? special : entry)),
  );
  return done();
});

export const deleteSpecial = guarded("staff", async (user, form) => {
  const id = text(form, "id", { required: true });
  await change<DatedSpecial[]>("specials", [], who(user), "Removed a special", (list) => list.filter((e) => e.id !== id));
  return done("Removed.");
});

/* ---------- events ---------- */

const CATEGORIES: EventCategory[] = ["music", "sports", "party", "other"];

function readEvent(form: FormData, id: string): BarEvent {
  const category = String(form.get("category")) as EventCategory;
  return {
    id,
    title: text(form, "title", { required: true, max: 90, label: "Event name" }),
    date: date(form, "date", { required: true, label: "Date" })!,
    start: time(form, "start", { required: true, label: "Start time" })!,
    end: time(form, "end", { label: "End time" }),
    category: CATEGORIES.includes(category) ? category : "other",
    description: optional(form, "description", { max: 600 }),
    channel: optional(form, "channel", { max: 80 }),
    photo: optional(form, "photo", { max: 200 }),
  };
}

export const addEvent = guarded("staff", async (user, form) => {
  const event = readEvent(form, newId());
  await change<BarEvent[]>("events", [], who(user), `Added event "${event.title}"`, (list) => [...list, event]);
  return done("Event added. It disappears from the site after its date.");
});

export const updateEvent = guarded("staff", async (user, form) => {
  const id = text(form, "id", { required: true });
  const event = readEvent(form, id);
  await change<BarEvent[]>("events", [], who(user), `Changed event "${event.title}"`, (list) =>
    list.map((entry) => (entry.id === id ? event : entry)),
  );
  return done();
});

export const deleteEvent = guarded("staff", async (user, form) => {
  const id = text(form, "id", { required: true });
  await change<BarEvent[]>("events", [], who(user), "Removed an event", (list) => list.filter((e) => e.id !== id));
  return done("Removed.");
});

/* ---------- hours ---------- */

export const saveHours = guarded("owner", async (user, form) => {
  const current = getHours();
  const hours: Hours = {
    ...current,
    opens: time(form, "opens", { required: true, label: "Opening time" })!,
    closes: time(form, "closes", { required: true, label: "Closing time" })!,
    kitchenCloses: time(form, "kitchenCloses", { required: true, label: "Kitchen closing time" })!,
    happyHour: {
      ends: time(form, "hhEnds", { required: true, label: "Happy hour end" })!,
      allDaySunday: flag(form, "hhSunday"),
      deal: text(form, "hhDeal", { max: 40, label: "Happy hour deal" }),
      draftPrice: text(form, "draftPrice", { max: 10, label: "Happy hour draft price" }),
      draftRegular: text(form, "draftRegular", { max: 10, label: "Regular draft price" }),
    },
  };
  await save("hours", hours, who(user), "Changed hours and happy hour");
  return done();
});

export const addClosure = guarded("owner", async (user, form) => {
  const closure: Closure = {
    id: newId(),
    date: date(form, "date", { required: true, label: "Date" })!,
    label: text(form, "label", { required: true, max: 60, label: "What it's for" }),
    closed: form.get("closed") !== "open",
    note: optional(form, "note", { max: 100 }),
  };
  await change<Hours>("hours", DEFAULT_HOURS, who(user), `Added ${closure.label} (${closure.date})`, (hours) => ({
    ...DEFAULT_HOURS,
    ...hours,
    closures: [...(hours.closures ?? []).filter((c) => c.date !== closure.date), closure].sort((a, b) =>
      a.date.localeCompare(b.date),
    ),
  }));
  return done("Added. It drops off by itself after that day.");
});

export const deleteClosure = guarded("owner", async (user, form) => {
  const id = text(form, "id", { required: true });
  await change<Hours>("hours", DEFAULT_HOURS, who(user), "Removed a holiday closure", (hours) => ({
    ...DEFAULT_HOURS,
    ...hours,
    closures: (hours.closures ?? []).filter((c) => c.id !== id),
  }));
  return done("Removed.");
});

/* ---------- food and drink menus ---------- */

type MenuKind = "menu" | "drinks";

function menuKind(form: FormData): MenuKind {
  return form.get("kind") === "drinks" ? "drinks" : "menu";
}

function menuDefaults(kind: MenuKind): MenuSectionDoc[] {
  return kind === "drinks" ? DEFAULT_DRINKS : DEFAULT_MENU;
}

function slug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "item"
  );
}

function uniqueId(base: string, taken: Set<string>): string {
  let id = base;
  for (let n = 2; taken.has(id); n += 1) id = `${base}-${n}`;
  return id;
}

function editMenu(kind: MenuKind, user: SessionUser, what: string, edit: (menu: MenuSectionDoc[]) => MenuSectionDoc[]) {
  return change<MenuSectionDoc[]>(kind, menuDefaults(kind), who(user), what, edit);
}

export const saveMenuItem = guarded("staff", async (user, form) => {
  const kind = menuKind(form);
  const id = text(form, "id", { required: true });
  const name = text(form, "name", { required: true, max: 80, label: "Name" });
  const price = priceCents(form, "price")!;
  const addLabel = optional(form, "addLabel", { max: 60 });
  const addPrice = addLabel ? priceCents(form, "addPrice", { label: "Add-on price", required: false }) : undefined;
  await editMenu(kind, user, `Changed ${name}`, (menu) =>
    menu.map((section) => ({
      ...section,
      items: section.items.map((item) =>
        item.id === id
          ? {
              ...item,
              name,
              desc: optional(form, "desc", { max: 300 }),
              priceCents: price,
              hot: flag(form, "hot") || undefined,
              soldOut: flag(form, "soldOut") || undefined,
              hidden: flag(form, "hidden") || undefined,
              variablePrice: flag(form, "variablePrice") || undefined,
              addLabel,
              addPriceCents: addPrice,
            }
          : item,
      ),
    })),
  );
  return done(`${name} saved.`);
});

export const toggleSoldOut = guarded("staff", async (user, form) => {
  const kind = menuKind(form);
  const id = text(form, "id", { required: true });
  let name = "";
  let now = false;
  await editMenu(kind, user, "Changed sold-out", (menu) =>
    menu.map((section) => ({
      ...section,
      items: section.items.map((item) => {
        if (item.id !== id) return item;
        name = item.name;
        now = !item.soldOut;
        return { ...item, soldOut: now || undefined };
      }),
    })),
  );
  return done(`${name} is ${now ? "sold out" : "back on"}.`);
});

export const addMenuItem = guarded("staff", async (user, form) => {
  const kind = menuKind(form);
  const sectionId = text(form, "section", { required: true });
  const name = text(form, "name", { required: true, max: 80, label: "Name" });
  const price = priceCents(form, "price")!;
  await editMenu(kind, user, `Added ${name}`, (menu) => {
    const taken = new Set(menu.flatMap((s) => s.items.map((i) => i.id)));
    const id = uniqueId(slug(name), taken);
    return menu.map((section) =>
      section.id === sectionId
        ? {
            ...section,
            items: [
              ...section.items,
              { id, name, desc: optional(form, "desc", { max: 300 }), priceCents: price, hot: flag(form, "hot") || undefined },
            ],
          }
        : section,
    );
  });
  return done(`${name} added.`);
});

export const deleteMenuItem = guarded("staff", async (user, form) => {
  const kind = menuKind(form);
  const id = text(form, "id", { required: true });
  await editMenu(kind, user, "Removed a menu item", (menu) =>
    menu.map((section) => ({ ...section, items: section.items.filter((item) => item.id !== id) })),
  );
  return done("Removed.");
});

export const moveMenuItem = guarded("staff", async (user, form) => {
  const kind = menuKind(form);
  const id = text(form, "id", { required: true });
  const step = form.get("dir") === "up" ? -1 : 1;
  await editMenu(kind, user, "Reordered the menu", (menu) =>
    menu.map((section) => {
      const index = section.items.findIndex((item) => item.id === id);
      const target = index + step;
      if (index < 0 || target < 0 || target >= section.items.length) return section;
      const items = [...section.items];
      [items[index], items[target]] = [items[target], items[index]];
      return { ...section, items };
    }),
  );
  return done("Moved.");
});

export const saveMenuSection = guarded("staff", async (user, form) => {
  const kind = menuKind(form);
  const id = text(form, "id", { required: true });
  const title = text(form, "title", { required: true, max: 60, label: "Section name" });
  await editMenu(kind, user, `Changed section ${title}`, (menu) =>
    menu.map((section) =>
      section.id === id
        ? { ...section, title, blurb: optional(form, "blurb", { max: 200 }), hidden: flag(form, "hidden") || undefined }
        : section,
    ),
  );
  return done(`${title} saved.`);
});

export const addMenuSection = guarded("staff", async (user, form) => {
  const kind = menuKind(form);
  const title = text(form, "title", { required: true, max: 60, label: "Section name" });
  await editMenu(kind, user, `Added section ${title}`, (menu) => {
    const id = uniqueId(slug(title), new Set(menu.map((s) => s.id)));
    return [...menu, { id, title, blurb: optional(form, "blurb", { max: 200 }), items: [] }];
  });
  return done(`${title} added. Now add items to it.`);
});

export const deleteMenuSection = guarded("staff", async (user, form) => {
  const kind = menuKind(form);
  const id = text(form, "id", { required: true });
  const menu = kind === "drinks" ? getDrinks() : getMenu();
  if (menu.find((s) => s.id === id)?.items.length) {
    throw new FieldError("Move or remove the items in this section first, or hide the section instead.");
  }
  await editMenu(kind, user, "Removed a menu section", (list) => list.filter((s) => s.id !== id));
  return done("Removed.");
});

export const moveMenuSection = guarded("staff", async (user, form) => {
  const kind = menuKind(form);
  const id = text(form, "id", { required: true });
  const step = form.get("dir") === "up" ? -1 : 1;
  await editMenu(kind, user, "Reordered menu sections", (menu) => {
    const index = menu.findIndex((s) => s.id === id);
    const target = index + step;
    if (index < 0 || target < 0 || target >= menu.length) return menu;
    const next = [...menu];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  });
  return done("Moved.");
});

/* ---------- bartenders ---------- */

function readStaff(form: FormData, id: string): StaffMember {
  return {
    id,
    name: text(form, "name", { required: true, max: 40, label: "Name" }),
    role: optional(form, "role", { max: 40 }),
    bio: optional(form, "bio", { max: 240 }),
    photo: optional(form, "photo", { max: 200 }),
    days: weekdays(form, "days"),
    active: flag(form, "active"),
  };
}

export const saveStaff = guarded("owner", async (user, form) => {
  const id = text(form, "id", { required: true });
  const member = readStaff(form, id);
  await change<StaffMember[]>("staff", DEFAULT_STAFF, who(user), `Changed ${member.name}`, (list) =>
    list.map((entry) => (entry.id === id ? member : entry)),
  );
  return done(`${member.name} saved.`);
});

export const addStaff = guarded("owner", async (user, form) => {
  const member = readStaff(form, newId());
  member.active = true;
  await change<StaffMember[]>("staff", DEFAULT_STAFF, who(user), `Added ${member.name}`, (list) => [...list, member]);
  return done(`${member.name} added.`);
});

export const deleteStaff = guarded("owner", async (user, form) => {
  const id = text(form, "id", { required: true });
  await change<StaffMember[]>("staff", DEFAULT_STAFF, who(user), "Removed a bartender", (list) =>
    list.filter((entry) => entry.id !== id),
  );
  return done("Removed.");
});

/* ---------- sports ---------- */

const LEAGUES: LeagueKey[] = ["nfl", "ncaaf", "nba", "ncaab", "nhl", "mlb", "wnba"];

export const saveSports = guarded("staff", async (user, form) => {
  const chosen = form.getAll("leagues").map(String) as LeagueKey[];
  const sports: SportsSettings = {
    leagues: LEAGUES.filter((league) => chosen.includes(league)),
    note: optional(form, "note", { max: 120 }),
  };
  await save("sports", sports, who(user), "Changed the games board");
  return done();
});

/* ---------- photos ---------- */

export const uploadPhoto = guarded("staff", async (user, form) => {
  const files = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) throw new FieldError("Choose at least one photo.");
  if (files.length > 10) throw new FieldError("Upload up to 10 photos at a time.");
  const alt = text(form, "alt", { max: 140, label: "Description" });
  const added: Photo[] = [];
  for (const file of files) {
    const stored = await storePhoto(file);
    added.push({
      ...stored,
      alt: alt || "Seadrift Sports Bar & Grill",
      caption: optional(form, "caption", { max: 140 }),
      inGallery: flag(form, "inGallery"),
      createdAt: new Date().toISOString(),
    });
  }
  await change<Photo[]>("photos", [], who(user), `Uploaded ${added.length} photo${added.length === 1 ? "" : "s"}`, (list) => [
    ...added,
    ...list,
  ]);
  return done(`${added.length} photo${added.length === 1 ? "" : "s"} uploaded.`);
});

export const updatePhoto = guarded("staff", async (user, form) => {
  const id = text(form, "id", { required: true });
  await change<Photo[]>("photos", [], who(user), "Changed a photo", (list) =>
    list.map((photo) =>
      photo.id === id
        ? {
            ...photo,
            alt: text(form, "alt", { max: 140, label: "Description" }) || photo.alt,
            caption: optional(form, "caption", { max: 140 }),
            inGallery: flag(form, "inGallery"),
          }
        : photo,
    ),
  );
  return done();
});

export const deletePhoto = guarded("staff", async (user, form) => {
  const id = text(form, "id", { required: true });
  let removed: Photo | undefined;
  await change<Photo[]>("photos", [], who(user), "Deleted a photo", (list) => {
    removed = list.find((photo) => photo.id === id);
    return list.filter((photo) => photo.id !== id);
  });
  if (removed) await deletePhotoFile(removed.url);
  return done("Deleted.");
});

/* ---------- messages ---------- */

export const setMessageStatus = guarded("staff", async (user, form) => {
  const id = text(form, "id", { required: true });
  const status = String(form.get("status")) as Message["status"];
  if (!["new", "read", "archived"].includes(status)) throw new FieldError("Unknown status.");
  await change<Message[]>("messages", [], who(user), `Marked a message ${status}`, (list) =>
    list.map((m) => (m.id === id ? { ...m, status } : m)),
  );
  return done();
});

export const deleteMessage = guarded("owner", async (user, form) => {
  const id = text(form, "id", { required: true });
  await change<Message[]>("messages", [], who(user), "Deleted a message", (list) => list.filter((m) => m.id !== id));
  return done("Deleted.");
});

/* ---------- settings ---------- */

export const saveSettings = guarded("owner", async (user, form) => {
  const current = { ...DEFAULT_SETTINGS };
  const announcementText = text(form, "announcement", { max: 140, label: "Announcement" });
  const settings: Settings = {
    ...current,
    phone: text(form, "phone", { required: true, max: 30, label: "Phone" }),
    email: email(form, "email", { required: true }),
    street: text(form, "street", { required: true, max: 80, label: "Street" }),
    city: text(form, "city", { required: true, max: 40, label: "City" }),
    region: text(form, "region", { required: true, max: 20, label: "State" }),
    postalCode: text(form, "postalCode", { required: true, max: 10, label: "ZIP code" }),
    facebookUrl: url(form, "facebookUrl", { label: "Facebook link" }),
    instagramUrl: url(form, "instagramUrl", { label: "Instagram link" }),
    orderOnlineUrl: url(form, "orderOnlineUrl", { label: "Online ordering link" }),
    showBartendersTonight: flag(form, "showBartendersTonight"),
    announcement: announcementText
      ? {
          text: announcementText,
          link: url(form, "announcementLink", { label: "Announcement link" }) || undefined,
          until: date(form, "announcementUntil", { label: "Show until" }),
        }
      : null,
    backdrops: Object.fromEntries(
      [...form.entries()]
        .filter(([key, value]) => key.startsWith("backdrop:") && typeof value === "string" && value.startsWith("/"))
        .map(([key, value]) => [key.slice("backdrop:".length), String(value)]),
    ),
  };
  await save("settings", settings, who(user), "Changed site settings");
  return done();
});

/* ---------- users ---------- */

export const addUser = guarded("owner", async (_user, form) => {
  const password = text(form, "password", { required: true, max: 200, label: "Password" });
  const problem = passwordProblem(password);
  if (problem) throw new FieldError(problem);
  const error = await createUser({
    email: email(form, "email", { required: true }),
    name: text(form, "name", { max: 60 }),
    role: form.get("role") === "owner" ? "owner" : "staff",
    password,
  });
  if (error) throw new FieldError(error);
  // Logins live outside the content store, so nothing else refreshes this
  // list: without this the new login only appeared after a manual reload.
  revalidatePath("/admin/users");
  return done("Login created. Give them the email and password.");
});

export const deleteUser = guarded("owner", async (user, form) => {
  const error = await removeUser(text(form, "id", { required: true }), user);
  if (error) throw new FieldError(error);
  revalidatePath("/admin/users");
  return done("Removed.");
});

export const changeMyPassword = guarded("staff", async (user, form) => {
  const next = text(form, "next", { required: true, max: 200, label: "New password" });
  if (next !== text(form, "confirm", { max: 200 })) throw new FieldError("The new passwords don't match.");
  const problem = passwordProblem(next);
  if (problem) throw new FieldError(problem);
  const error = await changePassword(user.id, text(form, "current", { required: true, max: 200, label: "Current password" }), next);
  if (error) throw new FieldError(error);
  return done("Password changed. Other devices are signed out.");
});
