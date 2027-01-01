import { it, expect } from "vitest";
import { contentSchema, initial, publicContent } from "../src/data/content";
import { retrieve } from "../src/server/retrieve";
it("keeps private notes out of public content", () => {
  const c = structuredClone(initial);
  c.posts.push({
    title: "hidden",
    slug: "hidden",
    topic: "hidden",
    body: "hidden",
    published: false,
  });
  expect(publicContent(c).posts).toHaveLength(0);
});
it("rejects javascript links and slug collisions", () => {
  const c = structuredClone(initial);
  c.projects[0].links[0].url = "javascript:void(0)";
  expect(contentSchema.safeParse(c).success).toBe(false);
  expect(
    contentSchema.safeParse({
      ...initial,
      projects: [...initial.projects, initial.projects[0]],
    }).success,
  ).toBe(false);
});
it("retrieves project references only from approved passages", () => {
  expect(retrieve(initial, "FlynGet Docker")[0].href).toBe("/projects/flynget");
  expect(retrieve(initial, "ADMIN_PASSWORD_HASH")).toEqual([]);
});
