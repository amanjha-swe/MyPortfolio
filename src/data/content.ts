import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { requireAdmin } from "./auth";
import { db } from "./db";
import { siteContent } from "./schema";
import { triggerSync } from "./sync";

const experienceEntry = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  period: z.string().min(1),
  place: z.string().min(1),
  tech: z.array(z.string().min(1)),
  bullets: z.array(z.string().min(1)),
  logoUrl: z.string().optional(),
  current: z.boolean().optional(),
});

const skillGroup = z.object({
  category: z.string().min(1),
  items: z.array(z.string().min(1)),
});

const educationEntry = z.object({
  title: z.string().min(1),
  place: z.string().min(1),
  period: z.string().min(1),
  logoUrl: z.string().optional(),
});

const siteContentInput = z.object({
  heroName: z.string().min(1).optional(),
  heroTagline: z.string().min(1).optional(),
  heroBio: z.string().min(1).optional(),
  aboutParagraphs: z.array(z.string().min(1)).optional(),
  experience: z.array(experienceEntry).optional(),
  skills: z.array(skillGroup).optional(),
  education: z.array(educationEntry).optional(),
  linkedinUrl: z.string().url().optional(),
  githubUrl: z.string().url().optional(),
  email: z.string().min(1).optional(),
  githubChartUsername: z.string().min(1).optional(),
  calendlyUrl: z.string().url().optional(),
  resumeDriveFileId: z.string().min(1).optional(),
});

export const getSiteContent = createServerFn({ method: "GET" }).handler(async () => {
  const [content] = await db.select().from(siteContent).where(eq(siteContent.id, 1)).limit(1);
  if (!content) throw Object.assign(new Error("Site content not seeded"), { statusCode: 500 });
  return content;
});

export const updateSiteContent = createServerFn({ method: "POST" })
  .validator(siteContentInput)
  .handler(async ({ data }) => {
    await requireAdmin();

    // Merge on DB level: construct only fields that are explicitly provided (not undefined)
    const updateData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        updateData[key] = value;
      }
    }

    const [updated] = await db
      .update(siteContent)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(siteContent.id, 1))
      .returning();
    triggerSync();
    return updated;
  });

const githubUsername = z.string().regex(/^[a-zA-Z0-9-]{1,39}$/);
let contributions: { username: string; year: number; count: number; fetched: number } | undefined;

export const getGitHubContributions = createServerFn({ method: "GET" })
  .validator(githubUsername)
  .handler(async ({ data: username }) => {
    const now = Date.now();
    const year = new Date(now).getUTCFullYear();
    const cached =
      contributions?.username === username && contributions.year === year ? contributions : null;
    if (cached && now - cached.fetched < 3600000) return cached;
    try {
      const response = await fetch(
        `https://github-contributions-api.jogruber.de/v4/${username}?y=${year}`,
        { signal: AbortSignal.timeout(4000) },
      );
      if (!response.ok) return cached;
      const count = (await response.json()).total?.[year];
      if (typeof count !== "number") return cached;
      contributions = { username, year, count, fetched: now };
      return contributions;
    } catch {
      return cached;
    }
  });

interface GitHubPush {
  repoName: string;
  message: string;
  url: string;
  date: string;
}

let latest: { username: string; push: GitHubPush | null; fetched: number } | undefined;

export const getLatestCommit = createServerFn({ method: "GET" })
  .validator(githubUsername)
  .handler(async ({ data: username }) => {
    const now = Date.now();
    const cached = latest?.username === username ? latest : null;
    if (cached && now - cached.fetched < 120000) return cached.push;

    const options = {
      headers: { "User-Agent": "MyPortfolio-App" },
      signal: AbortSignal.timeout(4500),
    };
    try {
      const response = await fetch(
        `https://api.github.com/users/${username}/events/public?per_page=100`,
        options,
      );
      if (!response.ok) return cached?.push ?? null;
      const events: Array<{
        type: string;
        repo: { name: string };
        created_at: string;
        payload?: { head?: string; ref?: string };
      }> = await response.json();
      const event = events.find(
        (e) =>
          e.type === "PushEvent" && e.payload?.head && Number.isFinite(Date.parse(e.created_at)),
      );
      if (!event) {
        latest = { username, push: null, fetched: now };
        return null;
      }
      const repoName = event.repo.name;
      const sha = event.payload?.head;
      const url = `https://github.com/${repoName}/commit/${sha}`;
      let message = `Pushed to ${event.payload?.ref?.replace(/^refs\/heads\//, "") || repoName}`;
      if (cached?.push?.url === url && cached.push.message !== message) {
        message = cached.push.message;
      } else {
        // Public push events include the head SHA but may omit the commit message.
        try {
          const commit = await fetch(
            `https://api.github.com/repos/${repoName}/commits/${sha}`,
            options,
          );
          if (commit.ok) message = (await commit.json()).commit?.message?.split("\n")[0] || message;
        } catch {
          // The event still gives us a valid branch, commit link and push time.
        }
      }
      const push = { repoName, message, url, date: event.created_at };
      latest = { username, push, fetched: now };
      return push;
    } catch {
      return cached?.push ?? null;
    }
  });
