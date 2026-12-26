import type { ExperienceEntry } from "@/data/schema";

export function CompanyName({ company, website }: Pick<ExperienceEntry, "company" | "website">) {
  if (!website) return <>{company}</>;
  return (
    <a
      href={website}
      target="_blank"
      rel="noopener noreferrer"
      className="hover:underline focus-visible:underline underline-offset-4"
    >
      {company}
    </a>
  );
}
