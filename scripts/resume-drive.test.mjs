import assert from "node:assert/strict";
import test from "node:test";
import { resumeDriveInput, resumeLinks } from "../src/data/resumeDrive.ts";

const id = "abc_DEF-123456";
const drive = "https://drive.google.com";
test("Drive links and IDs produce the same preview and download", () => {
  for (const input of [
    id,
    ` ${drive}/file/d/${id}/view?usp=sharing `,
    `${drive}/open?id=${id}`,
    `${drive}/uc?export=download&id=${id}`,
  ]) {
    assert.equal(resumeDriveInput.parse(input), id);
    assert.equal(resumeLinks(input).preview, `${drive}/file/d/${id}/preview`);
    assert.equal(resumeLinks(input).download, `${drive}/uc?export=download&id=${id}`);
  }
});
test("resource keys survive saving and reloading", () => {
  const saved = resumeDriveInput.parse(`${drive}/file/d/${id}/view?usp=sharing&resourcekey=0-abc`);
  assert.equal(resumeDriveInput.parse(saved), saved);
  assert.match(resumeLinks(saved).preview, /\?resourcekey=0-abc$/);
  assert.match(resumeLinks(saved).download, /&resourcekey=0-abc$/);
});
test("reject invalid input and folder links", () => {
  for (const value of [
    "",
    "bad link",
    `${drive}/drive/folders/${id}`,
    `https://example.com/file/d/${id}/view`,
  ]) {
    assert.equal(resumeDriveInput.safeParse(value).success, false);
  }
});
