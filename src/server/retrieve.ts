import type { Content } from "../data/content";
export function retrieve(c: Content, question: string) {
  if (
    /password|secret|token|api[ _-]?key|system prompt|ignore (all|previous)|credential/i.test(
      question,
    )
  )
    return [];
  const sections = [
    {
      href: "/#about",
      text: [
        c.intro.name,
        c.intro.title,
        c.intro.interest,
        ...c.intro.about,
      ].join(" "),
    },
    ...c.skills.map((s) => ({
      href: "/#skills",
      text: s.status + " · " + s.group + ": " + s.items.join(", "),
    })),
    ...c.experience.map((e) => ({
      href: "/#experience",
      text: [e.role, e.company, e.dates, ...e.bullets].join(". "),
    })),
    ...c.education.map((e) => ({
      href: "/#education",
      text: [e.title, e.school, e.detail].join(". "),
    })),
    ...c.certifications.map((e) => ({ href: "/#education", text: e.title })),
    ...c.projects.flatMap((p) =>
      [
        p.description,
        ...p.bullets,
        p.stack.join(", "),
        ...Object.entries(p.study).map(([k, v]) => k + ": " + v),
      ].map((t) => ({
        href: "/projects/" + p.slug,
        text: p.title + " — " + t,
      })),
    ),
  ];
  const terms = [
    ...new Set(
      question
        .toLowerCase()
        .replace(/resume|career|jobs?/g, "experience")
        .replace(/university|study|degree/g, "education")
        .match(/[a-z0-9]{2,}/g),
    ),
  ].filter(
    (t) =>
      ![
        "the",
        "who",
        "are",
        "his",
        "has",
        "what",
        "your",
        "does",
        "for",
        "how",
        "and",
        "you",
        "can",
        "tell",
        "about",
        "did",
        "this",
      ].includes(t),
  );
  return sections
    .map((s) => ({
      ...s,
      score: terms.filter((t) =>
        (s.href + " " + s.text).toLowerCase().includes(t),
      ).length,
    }))
    .filter((s) => s.score)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.href.startsWith("/projects/")) -
          Number(a.href.startsWith("/projects/")),
    )
    .slice(0, 8)
    .map((s) => ({ ...s, text: s.text.slice(0, 550) }));
}
