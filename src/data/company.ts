import { z } from "zod";

export const companyUrl = z
  .string()
  .trim()
  .url("Enter a full website URL")
  .regex(/^https?:\/\//i, "Use https:// or http://");
