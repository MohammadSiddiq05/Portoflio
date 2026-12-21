# Portfolio build plan

## File structure

- `src/app/` - App Router page, global styles, metadata, robots, sitemap, 404
- `src/components/` - reusable navigation, theme toggle, motion reveal, section primitives
- `src/data/profile.ts` - single typed source of truth for all resume-approved content
- `public/` - resume drop-in location and favicon assets
- `README.md` - local setup, content editing, build, and Vercel deployment notes

## Component list

- `SiteHeader`: desktop navigation, mobile menu, theme toggle
- `HeroSection`: intro, primary actions, social/contact links
- `AboutSection`: summary and workflow context
- `SkillsSection`: grouped skill chips
- `ExperienceSection`: newest-first vertical timeline
- `ProjectsSection`: featured project plus responsive card grid
- `EducationSection`: education and certifications
- `ContactSection`: mailto, copy-email, and social links
- `Reveal`: subtle scroll entrance animation with reduced-motion support
- `ThemeToggle`: SSR-safe persisted dark/light mode

## Design tokens

- Base: deep ink `#0a0d12`, elevated surface `#11161f`, light surface `#f6f8fb`
- Accent: electric mint `#78f5c5`; supporting violet `#a78bfa`
- Text: white / slate in dark mode, ink / muted slate in light mode
- Shape: 16px cards, 1px soft borders, large editorial spacing
- Type: Geist Sans body with Geist Mono for labels and metadata
- Motion: 240ms ease-out fades and 3px hover lifts; disabled when reduced motion is preferred

## Build milestones

1. Scaffold Next.js, TypeScript, Tailwind CSS, and core data model.
2. Implement layout, navigation, theme, and hero/about sections.
3. Implement skills, experience, projects, education, and contact sections.
4. Add SEO, accessibility details, custom 404, README, and resume placeholder.
5. Run lint, build, and responsive browser checks; fix every issue found.
