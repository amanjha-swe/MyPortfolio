import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "./db";
import { requireAdmin } from "./auth";
import { milestoneStories, milestoneMedia } from "./schema";
import { initialStories, stories } from "./milestoneModel";
import { triggerSync } from "./sync";

export const getStories = createServerFn({ method: "GET" }).handler(async () => {
  const [row] = await db.select().from(milestoneStories).where(eq(milestoneStories.id, 1));
  return row?.entries ?? initialStories;
});

export const saveStories = createServerFn({ method: "POST" })
  .validator(stories)
  .handler(async ({ data }) => {
    await requireAdmin();
    await db
      .insert(milestoneStories)
      .values({ id: 1, entries: data })
      .onConflictDoUpdate({ target: milestoneStories.id, set: { entries: data } });
    triggerSync();
    return data;
  });

export const uploadPhoto = createServerFn({ method: "POST" })
  .validator(
    z
      .string()
      .max(2800000)
      .regex(/^UklGR[\w+/]+=*$/),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    if (Buffer.from(data.slice(0, 16), "base64").toString("ascii", 8, 12) !== "WEBP")
      throw Error("Invalid image");
    const [photo] = await db
      .insert(milestoneMedia)
      .values({ webp: data })
      .returning({ id: milestoneMedia.id });
    return "/milestone-media/" + photo.id;
  });
