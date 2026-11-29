/** Build-time star count with a sane offline fallback. */
let cached: string | null = null;

export async function starCount(): Promise<string> {
  if (cached) return cached;
  try {
    const response = await fetch('https://api.github.com/repos/caelestia-kde/caelestia', {
      headers: { accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) throw new Error(String(response.status));
    const data = (await response.json()) as { stargazers_count?: number };
    const count = data.stargazers_count ?? 0;
    cached = count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count);
  } catch {
    cached = '1.1k';
  }
  return cached;
}
