import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CmsService } from "./cms/cms.service";
import { mediaConfig, MediaStorage } from "./cms/media.storage";

test("media uses VPS storage and rejects unsupported drivers", () => {
  assert.equal(mediaConfig({}).driver, "local");
  assert.match(mediaConfig({}).dir, /[\\/]\.bull-cms[\\/]uploads$/);
  assert.throws(() => mediaConfig({ MEDIA_STORAGE: "r2" }));
  assert.throws(() => mediaConfig({ MEDIA_STORAGE: "other" }));
  assert.throws(() => mediaConfig({ MEDIA_DIR: "uploads" }));
  assert.throws(() => mediaConfig({ MEDIA_DIR: join(tmpdir(), "public", "images") }));
  assert.equal(mediaConfig({ MEDIA_DIR: join(tmpdir(), "bull-uploads") }).dir, join(tmpdir(), "bull-uploads"));
});

test("local uploads persist unique files and can roll back failed database inserts", async () => {
  const dir = await mkdtemp(join(tmpdir(), "bull-media-test-"));
  const storage = new MediaStorage();
  (storage as any).config = { driver: "local", dir };
  try {
    const bytes = Buffer.from("test image content");
    const first = await storage.put(bytes, "png", "image/png", null);
    const second = await storage.put(bytes, "png", "image/png", 2);
    assert.notEqual(first.url, second.url);
    assert.match(second.url, /^\/uploads\/dealer-2\//);
    await assert.rejects(storage.put(bytes, "png", "image/png", -1));
    assert.match(first.url, /^\/uploads\/common\/[a-f0-9-]+\.png$/);
    const path = join(dir, first.url.replace("/uploads/", ""));
    assert.deepEqual(await readFile(path), bytes);
    await first.discard();
    await assert.rejects(readFile(path));
    await assert.rejects(storage.put(bytes, "../html", "text/html", null));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});


test("media uploads enforce dealer ownership and lists use bounded keyset pagination", async () => {
  const service: any = Object.create(CmsService.prototype);
  const calls: any[] = [];
  Object.defineProperty(service, "pool", { value: { execute: async (sql: string, params: any[]) => { calls.push({ sql, params }); return [[{ id: 7 }]]; } } });
  const actor: any = { id: 1, role: "DEALER_ADMIN", dealer_id: 7 };
  assert.equal(await service.mediaOwner(actor, null), 7);
  await assert.rejects(service.mediaOwner(actor, 8));
  await assert.rejects(service.mediaOwner({ ...actor, role: "SUPER_ADMIN" }, -1));
  await service.media(actor, { before: "50", limit: "20" });
  const query = calls[calls.length-1];
  assert.match(query.sql, /dealer_id IS NULL OR dealer_id=\?/);
  assert.match(query.sql, /id<\?/);
  assert.match(query.sql, /LIMIT 20$/);
  assert.deepEqual(query.params, [7, 50]);
  await assert.rejects(service.media(actor, { limit: "10000" }));
  await assert.rejects(service.media(actor, { dealerId: "8" }));
});
