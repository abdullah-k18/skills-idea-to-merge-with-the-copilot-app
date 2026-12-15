const slugPattern = /^mona-[0-9a-zA-Z]{4}$/;

export function normalizeBookmarkUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error('Enter a web address to save.');
  }

  const trimmed = value.trim();
  const hasWebScheme = /^https?:/i.test(trimmed);
  const hasExplicitScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmed);
  const isHostWithPort = /^(?:\[[^\]]+\]|[^/?#\s:]+):\d+(?:[/?#]|$)/.test(trimmed);

  if (hasExplicitScheme && !hasWebScheme && !isHostWithPort) {
    throw new Error('Enter a valid HTTP or HTTPS web address.');
  }

  let url;
  try {
    url = new URL(hasWebScheme ? trimmed : `https://${trimmed}`);
  } catch {
    throw new Error('Enter a valid HTTP or HTTPS web address.');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Enter a valid HTTP or HTTPS web address.');
  }

  return url.toString();
}

export function parseStoredBookmarks(rawValue) {
  if (typeof rawValue !== 'string' || rawValue.trim() === '') {
    return [];
  }

  let parsed;
  try {
    parsed = JSON.parse(rawValue);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed.flatMap((entry) => {
    if (
      entry === null ||
      typeof entry !== 'object' ||
      Array.isArray(entry) ||
      typeof entry.url !== 'string' ||
      typeof entry.slug !== 'string' ||
      !slugPattern.test(entry.slug)
    ) {
      return [];
    }

    try {
      return [{ url: normalizeBookmarkUrl(entry.url), slug: entry.slug }];
    } catch {
      return [];
    }
  });
}

export function formatBookmark({ url, slug }) {
  return `${url} :: ${slug}`;
}
