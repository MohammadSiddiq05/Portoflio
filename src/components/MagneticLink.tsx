"use client";

import type { ReactNode } from "react";

export function MagneticLink({ href, children, className = "magnetic-link", ariaLabel, download, target, rel }: { href: string; children: ReactNode; className?: string; ariaLabel?: string; download?: boolean; target?: string; rel?: string }) {
  return <a className={className} href={href} aria-label={ariaLabel} download={download ?? href.endsWith(".pdf")} target={target} rel={rel}>{children}</a>;
}
