import { CatalogDoc } from "./types";

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function retrieveCatalogContext(
  docs: CatalogDoc[] | undefined,
  query: string,
  topK = 3,
): CatalogDoc[] {
  if (!docs?.length) return [];

  const qTerms = new Set(tokenize(query));
  const scored = docs.map((doc) => {
    const terms = new Set(tokenize(`${doc.title} ${doc.content} ${doc.tags?.join(" ") ?? ""}`));
    let score = 0;
    for (const term of qTerms) {
      if (terms.has(term)) score += 1;
    }
    return { doc, score };
  });

  return scored
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((x) => x.doc);
}
