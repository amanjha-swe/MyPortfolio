import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { getStories, saveStories, uploadPhoto } from "@/data/milestones";
import { stories, type Story } from "@/data/milestoneModel";
import { Milestones } from "./Milestones";

async function photo(file: File) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const url = canvas.toDataURL("image/webp", 0.85);
  if (!url.startsWith("data:image/webp;") || url.length > 2800000) throw Error();
  return uploadPhoto({ data: url.split(",")[1] });
}

const empty = { label: "", headline: "", description: "", image: "" };
export function MilestoneEditor() {
  const query = useQuery({ queryKey: ["milestones"], queryFn: () => getStories() });
  const client = useQueryClient();
  const [draft, setDraft] = useState<Story[]>();
  const [busy, setBusy] = useState(false);
  if (!query.data)
    return <p>{query.isError ? "Unable to load milestones" : "Loading milestones…"}</p>;
  const items = draft ?? query.data;
  function change(edit: (list: Story[]) => void) {
    const copy = structuredClone(items);
    edit(copy);
    setDraft(copy);
  }
  function imageField(value: string, update: (url: string) => void) {
    return (
      <div className="grid gap-2">
        {value && <img src={value} alt="Photo preview" className="max-h-32 rounded-lg" />}
        <Input
          aria-label="Photo URL"
          value={value}
          placeholder="HTTPS image URL or upload below"
          onChange={(e) => update(e.target.value)}
        />
        <Input
          aria-label="Upload photo"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            setBusy(true);
            try {
              update(await photo(file));
              toast.success("Photo uploaded. Save milestones to display it.");
            } catch {
              toast.error("Upload failed. Try a smaller PNG, JPEG or WebP.");
            } finally {
              setBusy(false);
            }
          }}
        />
      </div>
    );
  }
  async function save() {
    const parsed = stories.safeParse(items);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      toast.error(
        "Milestone " +
          (Number(issue.path[0]) + 1) +
          " · " +
          issue.path.slice(1).join(" ") +
          " — " +
          issue.message,
      );
      return;
    }
    setBusy(true);
    try {
      const saved = await saveStories({ data: parsed.data });
      client.setQueryData(["milestones"], saved);
      setDraft(undefined);
      toast.success("Milestones saved");
    } catch {
      toast.error("Unable to save milestones");
    } finally {
      setBusy(false);
    }
  }
  return (
    <fieldset
      disabled={busy}
      className="my-8 grid min-w-0 gap-4 border-b border-border pb-8 text-sm"
    >
      <legend className="mb-2 text-lg font-semibold">Personal Milestones</legend>
      <p className="text-muted">
        Upload public photos only. Photos upload immediately. Save milestones separately to publish
        your changes.
      </p>
      {items.map((entry, i) => (
        <details key={i} className="rounded-xl border border-border p-4">
          <summary className="cursor-pointer font-semibold">
            {entry.title || "New milestone"}
          </summary>
          <div className="mt-4 grid gap-4">
            <div className="flex flex-wrap gap-2">
              {i > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => change((a) => a.splice(i - 1, 0, ...a.splice(i, 1)))}
                >
                  Move up
                </Button>
              )}
              <Button
                type="button"
                variant="destructive"
                onClick={() => change((a) => a.splice(i, 1))}
              >
                Remove milestone
              </Button>
            </div>
            <label>
              Milestone title
              <Input
                value={entry.title}
                onChange={(e) => change((a) => (a[i].title = e.target.value))}
              />
            </label>
            {entry.chapters.map((c, j) => (
              <div key={j} className="grid gap-2 border-t border-border pt-4">
                <strong>Chapter {j + 1}</strong>
                <label>
                  Label
                  <Input
                    value={c.label}
                    onChange={(e) => change((a) => (a[i].chapters[j].label = e.target.value))}
                  />
                </label>
                <label>
                  Headline
                  <Input
                    value={c.headline}
                    onChange={(e) => change((a) => (a[i].chapters[j].headline = e.target.value))}
                  />
                </label>
                <label>
                  Description
                  <Textarea
                    value={c.description}
                    onChange={(e) => change((a) => (a[i].chapters[j].description = e.target.value))}
                  />
                </label>
                Chapter photo (optional)
                {imageField(c.image, (url) => change((a) => (a[i].chapters[j].image = url)))}
                <div className="flex gap-2">
                  {j > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        change((a) => {
                          const parts = a[i].chapters;
                          parts.splice(j - 1, 0, ...parts.splice(j, 1));
                        })
                      }
                    >
                      Move up
                    </Button>
                  )}
                  {entry.chapters.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => change((a) => a[i].chapters.splice(j, 1))}
                    >
                      Remove chapter
                    </Button>
                  )}
                </div>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => change((a) => a[i].chapters.push({ ...empty }))}
            >
              Add chapter
            </Button>
            <strong>Reveal card (optional)</strong>
            {imageField(entry.result, (url) => change((a) => (a[i].result = url)))}
            <label>
              Card description
              <Input
                value={entry.resultAlt}
                onChange={(e) => change((a) => (a[i].resultAlt = e.target.value))}
              />
            </label>
            <details>
              <summary className="cursor-pointer">Preview</summary>
              <Milestones items={[entry]} />
            </details>
          </div>
        </details>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            change((a) =>
              a.push({ title: "", chapters: [{ ...empty }], result: "", resultAlt: "" }),
            )
          }
        >
          Add milestone
        </Button>
        <Button type="button" disabled={!draft} onClick={save}>
          Save milestones
        </Button>
        {draft && (
          <Button type="button" variant="outline" onClick={() => setDraft(undefined)}>
            Discard changes
          </Button>
        )}
      </div>
    </fieldset>
  );
}
