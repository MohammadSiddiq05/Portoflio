import { z } from "zod";
import { profile } from "./profile";

const line = z.string().trim().min(1).max(220);
const prose = line.max(2400);
const url = z.url({ protocol: /^https$/ }).max(500);
const media = z
  .string()
  .regex(
    /^\/(?:api\/media\/[a-f0-9-]{36}|projects\/[a-z-]+\.png|Muhammad_Siddiq_Shah_Resume\.pdf)$/,
  );
const list = z.array(line).max(32);
const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(72);
export const study = z.object({
  problem: prose,
  solution: prose,
  client: prose,
  api: prose,
  data: prose,
  access: prose,
  deployment: prose,
  decision: prose,
  limits: prose,
  next: prose,
});
export const projectSchema = z.object({
  slug,
  title: line,
  category: line,
  description: prose,
  stack: list,
  bullets: z.array(prose).max(12),
  links: z.array(z.object({ label: line, url })).max(6),
  image: media,
  study,
});
export type Project = z.infer<typeof projectSchema>;
export const contentSchema = z
  .object({
    intro: z.object({
      name: line,
      title: line,
      location: line,
      email: z.email(),
      github: url,
      linkedin: url,
      available: z.boolean(),
      summary: prose,
      interest: prose,
      about: z.array(prose).min(1).max(6),
      resume: media,
    }),
    skills: z
      .array(
        z.object({
          group: line,
          items: list.min(1),
          status: z.enum(["Practice", "Learning", "Professional"]),
        }),
      )
      .max(40),
    experience: z
      .array(
        z.object({
          role: line,
          company: line,
          dates: line,
          bullets: z.array(prose).min(1),
          stack: list,
        }),
      )
      .max(50),
    education: z
      .array(z.object({ title: line, school: line, detail: line }))
      .max(32),
    certifications: z
      .array(z.object({ title: line, file: media.or(z.literal("")) }))
      .max(50),
    projects: z.array(projectSchema).max(40),
    posts: z
      .array(
        z.object({
          title: line,
          slug,
          topic: line,
          body: z.string().trim().min(1).max(40000),
          published: z.boolean(),
        }),
      )
      .max(150),
  })
  .superRefine((c, ctx) => {
    for (const k of ["posts", "projects"] as const)
      if (new Set(c[k].map((v) => v.slug)).size !== c[k].length)
        ctx.addIssue({ code: "custom", message: "Duplicate slug", path: [k] });
  });
export type Content = z.infer<typeof contentSchema>;
const studies: z.infer<typeof study>[] = [
  {
    problem:
      "A buyer needs an item from another country. A traveler may already be making that journey. How do they agree on the handoff?",
    solution:
      "Connect buyers with verified travelers across web and mobile. Chat and notifications keep the conversation close to the request.",
    client:
      "Next.js on the web and React Native with Expo on mobile serve two sides of the marketplace.",
    api: "Node.js and Express handle backend operations. Socket.IO carries live chat alongside notifications.",
    data: "MongoDB Atlas supports application data. Product images use separate production storage. The exact collection schema is private.",
    access:
      "Traveler verification is part of the product. A security review should check membership on every chat event and limit access to delivery details.",
    deployment:
      "I packaged the backend in Docker and deployed it to AWS EC2, connecting it to Atlas and image storage.",
    decision:
      "A conversation needs live updates, while photos can remain in persistent storage. Separating them keeps large media out of the messaging path.",
    limits:
      "The public demo does not establish message delivery guarantees or show the verification process end to end.",
    next: "Test interrupted journeys with reconnects, duplicate messages and delayed notifications.",
  },
  {
    problem:
      "A site owner wants to see who is active now and understand which channels brought visitors over time.",
    solution:
      "An authenticated dashboard brings sessions, device and browser breakdowns, geography, referrers and UTM attribution into hourly and daily views.",
    client:
      "Next.js and TypeScript render the dashboard. Recharts presents the time series and Tailwind styles the views.",
    api: "The application turns traffic observations into dashboard queries. The public materials do not specify a collection protocol or refresh interval.",
    data: "Drizzle ORM connects the application to Neon PostgreSQL. Sessions and traffic dimensions are the basis for the reports.",
    access:
      "Clerk provides authentication. Site-level permissions and retention of visitor data are important review points.",
    deployment:
      "A public web demo is linked here. Neon hosts the PostgreSQL data. The release pipeline is undocumented.",
    decision:
      "An active-user view answers a different question from an hourly chart. Showing both gives short visits context across a longer reporting window.",
    limits:
      "Traffic volume, bot exclusion and attribution accuracy have not been independently measured.",
    next: "Check session boundaries across time zones and evaluate retention rules for referrer data.",
  },
  {
    problem:
      "A property search often ends in a separate conversation. Buyers need a way to return to a listing and contact its owner.",
    solution:
      "Search and save properties, manage listings with images and chat directly with sellers.",
    client:
      "React handles search, saved properties, listing forms and buyer–seller conversations.",
    api: "Express and Node.js handle CRUD operations. Socket.IO supports live conversations and Cloudinary handles uploaded media.",
    data: "Prisma accesses MongoDB Atlas for the marketplace. Listings, accounts and saved properties are the core concepts.",
    access:
      "The stack includes JWT and Zod. Ownership of edits, chat membership and media permissions need server-side checks.",
    deployment:
      "The linked GitHub repository is the available distribution. No production hosting or automated release process is claimed.",
    decision:
      "Listing edits need a durable record. A separate live channel lets buyers and sellers talk while browsing.",
    limits:
      "The code link is the reference for this project. Production throughput and moderation workflows are unverified.",
    next: "Test concurrent updates to a listing and review cleanup of photos after a property is removed.",
  },
];
const [languages, front, backend, cloud, tools, ai] = profile.skills;
export const initial: Content = contentSchema.parse({
  intro: {
    ...profile,
    available: profile.AVAILABLE_FOR_WORK,
    summary:
      "I build full-stack web and mobile products, from the first product decisions to deployment.",
    interest: "Currently exploring AI and agent security.",
    resume: "/Muhammad_Siddiq_Shah_Resume.pdf",
  },
  skills: [
    { ...languages, group: "Programming languages" },
    { ...front, group: "Frontend engineering" },
    { group: "Backend engineering", items: backend.items.slice(0, 4) },
    { group: "Databases", items: backend.items.slice(4) },
    cloud,
    {
      group: "Software architecture",
      items: ["REST APIs", "Real-time messaging", "Client–server systems"],
    },
    {
      group: "AI & machine learning",
      items: ["AI agents", "Machine learning fundamentals"],
      status: "Learning",
    },
    {
      group: "Application & AI security",
      items: ["Agent security", "AI permissions"],
      status: "Learning",
    },
    tools,
    ai,
  ].map((s) => ({ status: "Practice", ...s })),
  experience: profile.experience.map((e, i) => ({
    ...e,
    stack: i
      ? [
          "React.js",
          "Next.js",
          "Node.js",
          "Express.js",
          "MongoDB",
          "PostgreSQL",
        ]
      : ["Next.js", "Express.js", "MongoDB", "Stripe Checkout"],
  })),
  education: profile.education,
  certifications: profile.certifications.map((title) => ({ title, file: "" })),
  projects: profile.projects.map((p, i) => ({
    ...p,
    slug: ["flynget", "webtracker", "real-estate"][i],
    image: [
      "/projects/flynget.png",
      "/projects/webtracker.png",
      "/projects/real-estate.png",
    ][i],
    study: studies[i],
  })),
  posts: [],
});
export function publicContent(c: Content) {
  return { ...c, posts: c.posts.filter((p) => p.published) };
}
