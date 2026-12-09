import { mkdir, readFile, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
const root = path.resolve("data/uploads");
function location(key: string) {
  if (!/^[a-f0-9-]{36}$/.test(key)) throw new Error("Invalid file key.");
  return path.join(root, key);
}
export async function store(key: string, bytes: Buffer) {
  await mkdir(root, { recursive: true });
  await writeFile(location(key), bytes, { flag: "wx" });
}
export const load = (key: string) => readFile(location(key));
export const remove = (key: string) => unlink(location(key));
