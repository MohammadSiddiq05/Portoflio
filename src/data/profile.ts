export type Link = { label: string; href: string };

export type Experience = {
  role: string;
  company: string;
  dates: string;
  bullets: string[];
};

export type Project = {
  title: string;
  category: string;
  description: string;
  stack: string[];
  bullets: string[];
  links: ProjectLink[];
  featured?: boolean;
};

export type ProjectLink = { label: string; url: string };

export const profile = {
  name: "Muhammad Siddiq Shah",
  firstName: "Muhammad",
  title: "Full Stack Developer",
  location: "Karachi",
  email: "siddiqshah478@gmail.com",
  github: "https://github.com/MohammadSiddiq05",
  linkedin: "https://www.linkedin.com/in/muhammad-siddiq-shah/",
  AVAILABLE_FOR_WORK: true,
  summary:
    "Full Stack Developer and Software Engineering student building web and mobile products with React, Next.js, React Native, Node.js, MongoDB, and PostgreSQL. Experienced in REST APIs, authentication, real-time systems, payments, Docker, and AWS deployment, with product planning experience on FlynGet.",
  valueStatement:
    "I build web and mobile products from product planning through reliable full-stack delivery.",
  about: [
    "I build web and mobile products with React, Next.js, React Native, Node.js, MongoDB, and PostgreSQL. My work includes REST APIs, authentication, real-time systems, payments, Docker, and AWS deployment.",
    "On FlynGet, I contributed to product planning as well as engineering delivery. I also use Claude Code, OpenAI Codex, Replit, Antigravity, and Emergent in my development workflow.",
  ],
  skills: [
    { group: "Languages", items: ["JavaScript (ES6+)", "TypeScript", "Python", "HTML5", "CSS3"] },
    { group: "Frontend", items: ["React.js", "Next.js", "React Native/Expo", "Tailwind CSS", "Shadcn UI"] },
    { group: "Backend & Data", items: ["Node.js", "Express.js", "REST APIs", "Socket.IO", "MongoDB", "PostgreSQL", "Prisma", "Drizzle ORM"] },
    { group: "DevOps & Cloud", items: ["Docker", "AWS EC2", "GitHub Actions", "CI/CD", "Vercel", "Railway", "Render"] },
    { group: "Tools & Services", items: ["Git", "GitHub", "Clerk", "Stripe Checkout", "Neon", "ImageKit", "Cloudinary"] },
    { group: "AI-Assisted Development", items: ["Claude Code", "OpenAI Codex", "Replit", "Antigravity", "Emergent"] },
  ],
  experience: [
    {
      role: "Junior Full Stack Developer",
      company: "Femi Enterprises",
      dates: "Oct 2026 - Nov 2026",
      bullets: [
        "Built the admin panel for a salon/spa booking platform using Next.js, Express.js, and MongoDB.",
        "Developed the admin panel for an e-commerce platform using Next.js, Express.js, and MongoDB.",
        "Integrated Stripe Checkout, redirecting users from a payment button to a Stripe-hosted payment page.",
      ],
    },
    {
      role: "Full Stack Engineer Intern",
      company: "Saylani Mass IT Training (SMIT)",
      dates: "May 2026 - Aug 2026",
      bullets: [
        "Build and maintain full-stack applications with React.js, Next.js, Node.js, Express.js, MongoDB, and PostgreSQL.",
        "Develop REST APIs, authentication flows, database operations, external-service integrations, and real-time features.",
        "Contribute to production-oriented products including FlynGet, a web analytics platform, and a real estate marketplace.",
      ],
    },
  ] satisfies Experience[],
  projects: [
    {
      title: "FlynGet",
      category: "Traveler-Powered P2P Marketplace",
      description: "A marketplace connecting buyers with verified international travelers.",
      bullets: ["Led product planning and contributed to engineering delivery.", "Dockerized and deployed the backend on AWS EC2; integrated MongoDB Atlas, real-time chat, notifications, and production image storage."],
      stack: ["Next.js", "React Native/Expo", "Node.js", "Express.js", "MongoDB Atlas", "Socket.IO", "Docker", "AWS EC2"],
      links: [
        { label: "Website", url: "https://www.flynget.com/" },
        { label: "App", url: "https://flynget-mobile-application.vercel.app" },
      ],
      featured: true,
    },
    {
      title: "WebTracker",
      category: "Real-Time Web Analytics",
      description: "Built an authenticated analytics dashboard tracking active users, sessions, geography, devices, browsers, referrers, and UTM parameters, with hourly and daily visualizations.",
      bullets: [],
      stack: ["Next.js", "TypeScript", "Tailwind CSS", "Drizzle ORM", "Neon PostgreSQL", "Clerk", "Recharts"],
      links: [{ label: "Live", url: "https://web-tracker-smoky.vercel.app/" }],
    },
    {
      title: "Real Estate Marketplace",
      category: "Marketplace Platform",
      description: "Developed property search, listings, saved properties, authentication, and CRUD workflows, plus real-time buyer-seller chat and media uploads.",
      bullets: [],
      stack: ["React", "Node.js", "Express.js", "Prisma", "MongoDB Atlas", "JWT", "Socket.IO", "Cloudinary", "Zod"],
      links: [{ label: "Code", url: "https://github.com/MohammadSiddiq05/real-state-app" }],
    },
  ] satisfies Project[],
  education: [
    { title: "B.E. Software Engineering", school: "Muhammad Ali Jinnah University", detail: "2024 - Present, CGPA 3.47/4.00" },
    { title: "Full Stack Development", school: "Saylani Mass IT Training", detail: "2025 - 2026" },
  ],
  certifications: ["JavaScript Algorithms and Data Structures", "Responsive Web Design (freeCodeCamp)"],
} as const;

export const navigation = ["About", "Skills", "Experience", "Projects", "Education", "Contact"] as const;
