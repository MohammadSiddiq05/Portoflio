export const experiments = [
  "Load balancing",
  "Redis cache",
  "Rate limiting",
  "API lifecycle",
  "Database index",
  "AI retrieval",
];

export function balance(
  state: { jobs: number[][]; totals: number[]; cursor: number },
  online: boolean[],
  least: boolean,
  rate: number,
) {
  const jobs = state.jobs.map((q, i) =>
    online[i] ? q.map((n) => n - 1).filter((n) => n > 0) : [],
  );
  const totals = [...state.totals];
  let cursor = state.cursor;
  const available = jobs.map((_, i) => i).filter((i) => online[i]);
  if (available.length)
    for (let n = 0; n < rate; n++) {
      const next = available.find((i) => i >= cursor) ?? available[0];
      const target = least
        ? available.reduce(
            (a, b) => (jobs[b].length < jobs[a].length ? b : a),
            next,
          )
        : next;
      jobs[target].push([2, 4, 7][target]);
      totals[target]++;
      cursor = (target + 1) % jobs.length;
    }
  return { jobs, totals, cursor };
}

export function searchTrace(target: number, indexed: boolean) {
  const trace: number[] = [];
  let low = 1,
    high = 64;
  while (low <= high) {
    const row = indexed ? Math.floor((low + high) / 2) : low;
    trace.push(row);
    if (row === target) break;
    if (row < target) low = row + 1;
    else high = row - 1;
  }
  return trace;
}

// Shared vocabulary and normalized word counts make every score reproducible.
export function retrieveChunks(document: string, question: string) {
  const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const chunks = document
    .split(/[.!?\n]+/)
    .map((c) => c.trim())
    .filter(Boolean);
  const terms = [...new Set(words(document))];
  const encode = (s: string) => {
    const tokens = words(s);
    const counts = terms.map((t) => tokens.filter((w) => w === t).length);
    const norm = Math.hypot(...counts) || 1;
    return counts.map((v) => v / norm);
  };
  const query = encode(question);
  return chunks
    .map((text, i) => {
      const vector = encode(text);
      return {
        id: i + 1,
        text,
        vector,
        score: vector.reduce((n, v, j) => n + v * query[j], 0),
      };
    })
    .sort((a, b) => b.score - a.score);
}
