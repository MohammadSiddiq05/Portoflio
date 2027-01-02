import { it, expect } from "vitest";
import { balance, retrieveChunks, searchTrace } from "../src/app/lab/models";
import { contextualize, urduExcerpt } from "../src/server/context";
import { initial } from "../src/data/content";
it("routes around stopped nodes and accounts for in-flight work", () => {
  const state = { jobs: [[4, 4], [2], []], totals: [0, 0, 0], cursor: 0 };
  expect(balance(state, [true, false, true], false, 4).totals).toEqual([
    2, 0, 2,
  ]);
  expect(balance(state, [true, false, true], true, 2).totals).toEqual([
    0, 0, 2,
  ]);
  expect(balance(state, [false, false, false], true, 1).jobs).toEqual([
    [],
    [],
    [],
  ]);
});
it("finds every key in logarithmic comparisons", () => {
  for (let i = 1; i <= 64; i++) {
    expect(searchTrace(i, true).at(-1)).toBe(i);
    expect(searchTrace(i, true).length).toBeLessThanOrEqual(7);
    expect(searchTrace(i, false)).toHaveLength(i);
  }
});
it("ranks chunks by cosine and handles absent evidence", () => {
  expect(retrieveChunks("First. Second third.", "third")[0].id).toBe(2);
  expect(retrieveChunks("First.", "second")[0].score).toBe(0);
});
it("uses a verified topic without trusting arbitrary context", () => {
  expect(
    contextualize(initial, "How was it deployed?", "/projects/flynget"),
  ).toContain("FlynGet");
  expect(contextualize(initial, "What about it?", "/admin")).toBe(
    "What about it?",
  );
  expect(
    urduExcerpt(
      initial,
      "/projects/flynget",
      "FlynGet — " + initial.projects[0].description,
    ),
  ).toContain("خریداروں");
});
