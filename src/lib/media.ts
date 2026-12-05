export function parseVideoUrls(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((v) => String(v || "").trim()).filter(Boolean).slice(0, 2);
  }
  const str = String(raw).trim();
  if (!str) return [];
  if (str.startsWith("[")) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v || "").trim()).filter(Boolean).slice(0, 2);
      }
    } catch {
      // fall through to single string
    }
  }
  return [str];
}

export function serializeVideoUrls(urls: string[]): string | null {
  const clean = urls.map((u) => String(u || "").trim()).filter(Boolean).slice(0, 2);
  if (clean.length === 0) return null;
  if (clean.length === 1) return clean[0];
  return JSON.stringify(clean);
}
