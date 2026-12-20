import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

process.umask(0o022);

const botDir = process.env.MAKEFUN_BOT_DIR || ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw);
const posts = Array.isArray(parsed.posts) ? parsed.posts : [];
const seen = new Set();
const clean = [];
for (const p of posts) {
  if (typeof p !== "string") continue;
  const url = p.trim();
  if (!/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(url)) continue;
  if (seen.has(url)) continue;
  seen.add(url);
  clean.push(url);
  if (clean.length === 4) break;
}

mkdirSync(outDir, { recursive: true, mode: 0o755 });
const outFile = join(outDir, "POSTS.json");
writeFileSync(outFile, JSON.stringify({ posts: clean }, null, 2) + "\n");
chmodSync(outFile, 0o644);
