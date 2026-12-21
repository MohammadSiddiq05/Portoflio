# Muhammad Siddiq Shah - Portfolio

Personal portfolio built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Three.js, and GSAP ScrollTrigger.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Edit content

All visible profile content is in `src/data/profile.ts`. Update links, copy, skills, experience, projects, education, and certifications there. Project buttons are typed in each project's `links` array. GitHub and LinkedIn profile URLs are also defined there.

The hero uses `public/images/siddiq-hero.webp` with a PNG fallback generated from the original portrait. To swap the image, replace `public/images/siddiq-original.png`, regenerate the cutout/crop with `python scripts/remove_bg.py` and `python scripts/crop-hero.py`, and keep the descriptive alt text in `src/app/page.tsx`. The resume download points to `public/Muhammad_Siddiq_Shah_Resume.pdf`.

The theme defaults to the system preference on first visit, stores the selected choice in localStorage, and uses CSS variables in `src/app/globals.css` for both themes. The pre-hydration script in `src/app/layout.tsx` prevents a flash of the wrong theme. The global WebGL world lives in `src/components/ImmersiveWorld.tsx`, while `src/components/PinnedProjectCarousel.tsx` owns the desktop ScrollTrigger passage and mobile stacked fallback. Both clean up browser resources and respect reduced motion.

Browser QA and screenshots:

```bash
npm run qa:browser
```

This checks the theme toggle/persistence, scroll-spy, project links, responsive overflow, and writes responsive dark/light screenshots into `screenshots/after/`.

## Checks

```bash
npm run lint
npm run build
```

## Deploy to Vercel

1. Push this project to a Git repository.
2. Import the repository into Vercel.
3. Keep the detected Next.js settings and deploy.

No environment variables are required.

## Remaining placeholders

- Replace `public/Muhammad_Siddiq_Shah_Resume.pdf` with the final PDF you want visitors to download.
- Replace the `example.com` values in `src/app/robots.ts` and `src/app/sitemap.ts` with the final deployed domain before launch.
- Add project URLs in `src/data/profile.ts` if live or code links become available.
