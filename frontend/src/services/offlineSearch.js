const storageKey = "nearcare:recent-medicine-searches:v1";
const maxSearches = 3;
const maxResults = 20;

export const emergencyNumbers = ["102", "108"];

export function readRecentSearches() {
  try {
    const entries = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(entries)
      ? entries.filter((entry) =>
        typeof entry?.query === "string" &&
        Number.isFinite(entry.savedAt) &&
        Array.isArray(entry.results))
      : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(query, places) {
  const normalized = query.trim();
  if (!normalized) return;

  const entry = {
    query: normalized,
    savedAt: Date.now(),
    results: places.slice(0, maxResults).map(({ name, address, medicine, dosage, type }) => ({
      name, address, medicine, dosage, type,
    })),
  };

  try {
    const otherSearches = readRecentSearches().filter(
      (search) => search.query.toLowerCase() !== normalized.toLowerCase(),
    );
    localStorage.setItem(storageKey, JSON.stringify([entry, ...otherSearches].slice(0, maxSearches)));
  } catch {
    // Private browsing or storage limits must not interrupt the online search.
  }
}

export function clearRecentSearches() {
  try {
    localStorage.removeItem(storageKey);
    return true;
  } catch {
    return false;
  }
}
