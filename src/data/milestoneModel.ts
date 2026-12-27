import { z } from "zod";

const image = z
  .string()
  .regex(
    /^(?:$|\/milestones\/[\w.-]+|\/milestone-media\/[a-f0-9-]{36}|https:\/\/[^\s]+)$/,
    "Use an HTTPS image URL or upload a photo",
  );
const heading = z.string().trim().min(1).max(120);
export const stories = z
  .array(
    z.object({
      title: heading,
      chapters: z
        .array(
          z.object({
            label: heading,
            headline: heading,
            description: z.string().trim().max(600),
            image,
          }),
        )
        .min(1)
        .max(20),
      result: image,
      resultAlt: z.string().max(240),
    }),
  )
  .max(50);
export type Story = z.infer<typeof stories>[number];
export const initialStories: Story[] = [
  {
    title: "Mercor Achievement 2026",
    chapters: [
      {
        label: "Aman’s 2026",
        headline: "My year at Mercor",
        description:
          "I joined Mercor in January and brought my software engineering experience to AI training.",
        image: "",
      },
      {
        label: "Your Time",
        headline: "100+ hours",
        description: "I spent the most time training AI in September.",
        image: "",
      },
      {
        label: "Your Domain",
        headline: "Software Engineering",
        description:
          "Mercor ranked me in the top 6% of paid software engineering experts and the top 5% in India.",
        image: "",
      },
      {
        label: "Your Wins",
        headline: "Top 8% overall",
        description:
          "This ranking compares earnings across all paid Mercor experts from January through November 2026.",
        image: "",
      },
    ],
    result: "/milestones/mercor-2026.png",
    resultAlt:
      "My Year at Mercor 2026 — Aman J., Gold. Top 6% in software engineering, September was my best month, 14 weeks with a payout.",
  },
];
