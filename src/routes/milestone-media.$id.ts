import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/data/db";
import { milestoneMedia } from "@/data/schema";

export const Route = createFileRoute("/milestone-media/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!z.string().uuid().safeParse(params.id).success)
          return new Response(null, { status: 404 });
        const [row] = await db
          .select()
          .from(milestoneMedia)
          .where(eq(milestoneMedia.id, params.id));
        if (!row) return new Response(null, { status: 404 });
        return new Response(Buffer.from(row.webp, "base64"), {
          headers: {
            "Content-Type": "image/webp",
            "Cache-Control": "public,max-age=86400",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
