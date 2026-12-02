export function parseAssetScan(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const prefixed = trimmed.match(/^ASSETX:([A-Z]+-\d+)$/i);
  if (prefixed?.[1]) return prefixed[1].toUpperCase();

  try {
    const url = new URL(trimmed);
    const match = url.pathname.match(/\/assets\/([A-Z]+-\d+)\/?$/i);
    if (match?.[1]) return match[1].toUpperCase();
  } catch {
    // A plain asset ID is also a valid scanner result.
  }

  return /^[A-Z]+-\d+$/i.test(trimmed) ? trimmed.toUpperCase() : null;
}

export function canSubmitComplaint(isAuthenticated: boolean, description: string) {
  return isAuthenticated && description.trim().length >= 10;
}
