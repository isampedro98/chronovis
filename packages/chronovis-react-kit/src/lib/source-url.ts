/** Allow only explicit absolute web URLs, including for direct React consumers. */
export function safeSourceUrl(value: string): string | undefined {
  const url = value.trim();
  if (!/^https?:\/\//i.test(url) || /[\u0000-\u0020\u007f]/.test(url)) return undefined;
  try {
    const parsed = new URL(url);
    return parsed.hostname && !parsed.username && !parsed.password &&
      (parsed.protocol === "https:" || parsed.protocol === "http:") ? url : undefined;
  } catch {
    return undefined;
  }
}
