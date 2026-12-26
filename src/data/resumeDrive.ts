import { z } from "zod";

const fileId = /^[\w-]{10,}$/;

export function resumeLinks(input: string) {
  let id = input.trim();
  let key = "";
  if (!fileId.test(id)) {
    let url: URL;
    try {
      url = new URL(id);
    } catch {
      return null;
    }
    if (url.origin !== "https://drive.google.com") return null;
    const path = url.pathname.match(
      /^\/file\/(?:u\/\d+\/)?d\/([\w-]+)(?:\/(?:view|preview|edit))?\/?$/,
    );
    id =
      path?.[1] ??
      (/^\/(open|uc|download)\/?$/.test(url.pathname) ? url.searchParams.get("id") : null) ??
      "";
    if (!fileId.test(id)) return null;
    key = url.searchParams.get("resourcekey") ?? "";
  }
  const base = `https://drive.google.com/file/d/${id}`;
  const query = key ? "resourcekey=" + encodeURIComponent(key) : "";
  return {
    stored: query ? `${base}/view?${query}` : id,
    preview: `${base}/preview${query ? "?" + query : ""}`,
    download: `https://drive.google.com/uc?export=download&id=${id}${query ? "&" + query : ""}`,
  };
}

export const resumeDriveInput = z.string().transform((value, ctx) => {
  const links = resumeLinks(value);
  if (links) return links.stored;
  ctx.addIssue({ code: "custom", message: "Enter a Google Drive file link or file ID." });
  return z.NEVER;
});
