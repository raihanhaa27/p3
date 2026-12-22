// Loader .env minimalis tanpa dependency.
// Di hosting (Railway, dll) file .env biasanya gak ada dan env var di-inject
// langsung oleh platform, jadi kalau file-nya gak ada ya udah, lanjut aja.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

export function loadDotEnv(file = '.env') {
  const fullPath = path.resolve(process.cwd(), file);
  if (!existsSync(fullPath)) return false;

  const content = readFileSync(fullPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eq = line.indexOf('=');
    if (eq === -1) continue;

    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (!key) continue;

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    // Jangan nimpa env var yang udah diset platform.
    if (!(key in process.env)) process.env[key] = value;
  }

  return true;
}
