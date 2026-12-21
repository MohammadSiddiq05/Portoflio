# Existing portfolio inspection

## Structure

- `src/app/page.tsx` renders the hero, About, Skills, Experience, Projects, Education, Contact, footer, and JSON-LD.
- `src/components/SiteHeader.tsx` renders the fixed header, desktop/mobile navigation, and theme toggle.
- `src/components/ThemeToggle.tsx` owns theme state and localStorage access.
- `src/components/Reveal.tsx` owns scroll entrance motion.
- `src/components/CopyEmail.tsx` owns the copy-email interaction.
- `src/data/profile.ts` is the single typed content source.
- `src/app/globals.css` contains global colors, light overrides, focus styles, and reduced-motion CSS.
- `tailwind.config.ts` sets `darkMode: "class"`.

## Theme root cause

At `src/components/ThemeToggle.tsx:12-20`, the toggle adds/removes `light` on `<html>` and `<body>`, and persists the choice in localStorage. The click handler is in a client component, so the state path itself is active.

The mismatch is that `tailwind.config.ts:4` configures only Tailwind's `dark` class, while the page uses `light:*` utilities throughout `src/app/page.tsx` and `src/components/SiteHeader.tsx`. Tailwind does not generate those `light:` variants from the current configuration. The visible surfaces therefore keep using hard-coded dark utilities such as `bg-ink`, `text-white`, `bg-slate-950/30`, and `text-slate-400` in `src/app/page.tsx:17-34`, so changing `body.light` only affects the body behind the page shell.

There is also no pre-hydration theme script in `src/app/layout.tsx`, so the first render cannot use the persisted or system preference before hydration.

## Other findings before editing

- The hero currently has no image component and leaves the right side empty (`src/app/page.tsx:20`). The available source is `public/siddiq-original.png`; `public/images/siddiq-original.png` does not currently exist.
- `src/data/profile.ts:47-53` still contains `ElectricSun`, `The Nest NV`, and `Revive`; `src/app/page.tsx:28` still renders `Links not provided`.
- The profile data has no `AVAILABLE_FOR_WORK` boolean and no Python or Emergent entries.
- Projects are rendered as one generic grid at `src/app/page.tsx:28`; the featured card uses a row span, which creates the reported dead space.
- The header is fixed but has no scroll-spy state (`src/components/SiteHeader.tsx:8-16`).
- Typography uses several 11-13px utility classes for chips, dates, and labels, and secondary text uses low-contrast slate values.
