/** Keep bundled picture paths working when Vite is hosted in a subdirectory. */
export function getQuizImageSrc(value?: string): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (/^(data:|https?:\/\/|blob:)/.test(trimmed)) return trimmed;
  const candidate = trimmed.replace(/\s+/g, "");
  if (candidate.length > 100 && /^[A-Za-z0-9+/=]+$/.test(candidate)) {
    return `data:image/png;base64,${candidate}`;
  }
  if (trimmed.startsWith("/")) return trimmed;
  return `${import.meta.env.BASE_URL}${trimmed.replace(/^\.?\//, "")}`;
}
