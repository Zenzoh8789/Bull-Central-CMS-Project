import { Injectable } from "@nestjs/common";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import { resolve, join, isAbsolute } from "node:path";
import { homedir } from "node:os";
import { randomUUID } from "node:crypto";

export function mediaConfig(env: NodeJS.ProcessEnv) {
  if (env.MEDIA_STORAGE && env.MEDIA_STORAGE !== "local")
    throw new Error(
      "Only local VPS media storage is supported. Set MEDIA_STORAGE=local.",
    );
  if (env.MEDIA_DIR && !isAbsolute(env.MEDIA_DIR))
    throw new Error("MEDIA_DIR must be an absolute persistent storage path outside source/public folders.");
  const dir = resolve(env.MEDIA_DIR || join(homedir(), ".bull-cms", "uploads"));
  if (dir.split(/[\\/]+/).some(segment => ["public", "src", "node_modules"].includes(segment.toLowerCase())))
    throw new Error("MEDIA_DIR cannot be a source/public folder. Use a dedicated VPS uploads directory.");
  return { driver: "local", dir };
}

@Injectable()
export class MediaStorage {
  private config = mediaConfig(process.env);
  async put(
    buffer: Buffer,
    extension: string,
    _mime: string,
    dealerId: number | null,
  ) {
    if (!["png", "jpg", "webp", "pdf"].includes(extension))
      throw new Error("Unsupported media extension");
    if (dealerId !== null && (!Number.isSafeInteger(dealerId) || dealerId < 1)) throw new Error("Invalid dealer media owner");
    const folder = dealerId === null ? "common" : `dealer-${dealerId}`;
    const directory = join(this.config.dir, folder);
    const name = randomUUID() + "." + extension;
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, name), buffer, { flag: "wx" });
    return {
      url: "/uploads/" + folder + "/" + name,
      discard: () => unlink(join(directory, name)),
    };
  }
}
