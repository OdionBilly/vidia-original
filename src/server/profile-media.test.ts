import assert from "node:assert/strict";
import test from "node:test";
import { validateProfileMedia } from "./profile-media";

test("profile photo uploads accept supported raster formats within the size limit", () => {
  assert.deepEqual(validateProfileMedia("profile-photo", "image/jpeg", 1024), { extension: "jpg" });
  assert.equal(validateProfileMedia("profile-photo", "image/svg+xml", 1024), null);
  assert.equal(validateProfileMedia("profile-photo", "image/png", 5 * 1024 * 1024 + 1), null);
});

test("video reel uploads accept supported formats within the size limit", () => {
  assert.deepEqual(validateProfileMedia("video-reel", "video/mp4", 1024), { extension: "mp4" });
  assert.equal(validateProfileMedia("video-reel", "video/mpeg", 1024), null);
  assert.equal(validateProfileMedia("video-reel", "video/webm", 100 * 1024 * 1024 + 1), null);
});

test("upload validation rejects unknown media types and invalid sizes", () => {
  assert.equal(validateProfileMedia("unknown", "image/png", 1024), null);
  assert.equal(validateProfileMedia("profile-photo", "image/png", 0), null);
  assert.equal(validateProfileMedia("video-reel", "video/mp4", Number.POSITIVE_INFINITY), null);
});
