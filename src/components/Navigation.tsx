"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Command, Menu, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { navigation } from "@/data/profile";
export function Navigation({
  resume,
  projects,
  assistant,
  home = false,
}: {
  resume: string;
  projects: { title: string; slug: string }[];
  assistant: boolean;
  home?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState("");
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("");
  const prefix = home ? "" : "/";
  const links = navigation.map((label) => ({
    label,
    href: prefix + "#" + label.toLowerCase(),
  }));
  const items = [
    ...links,
    { label: "Engineering Lab", href: "/lab" },
    { label: "Developer terminal", href: "/terminal" },
    { label: "Recruiter mode", href: "/recruiter" },
    ...projects.map((p) => ({
      label: "Case study · " + p.title,
      href: "/projects/" + p.slug,
    })),
    { label: "Switch theme", href: "#theme" },
    ...(assistant ? [{ label: "Ask Siddiq AI", href: "#assistant" }] : []),
    { label: "Engineering notes", href: "/notes" },
    { label: "Download resume", href: resume },
  ].filter((i) => i.label.toLowerCase().includes(search.toLowerCase()));
  function show(m: boolean) {
    setMenu(m);
    setSearch("");
    dialog.current?.showModal();
    if (!m) dialog.current?.querySelector("input")?.focus();
  }
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else if (!document.querySelector("dialog[open]")) show(false);
      }
    };
    document.addEventListener("keydown", shortcut);
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main > section[id]"),
    );
    let tops: number[] = [],
      height = 0;
    const fill = document.querySelector<HTMLElement>(".progress");
    let prev = -2;
    function scroll() {
      const y = window.scrollY;
      const i =
        y >= height - 2
          ? sections.length - 1
          : tops.filter((t) => t <= y).length - 1;
      if (prev !== i) {
        prev = i;
        setActive(sections[i]?.id ?? "");
      }
      if (fill)
        fill.style.transform = "scaleX(" + Math.min(1, y / height) + ")";
    }
    function refresh() {
      tops = sections.map(
        (s) =>
          s.getBoundingClientRect().top + window.scrollY - innerHeight * 0.33,
      );
      height = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      scroll();
    }
    const ro = new ResizeObserver(refresh);
    ro.observe(document.body);
    refresh();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", refresh);
    return () => {
      document.removeEventListener("keydown", shortcut);
      ro.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", refresh);
    };
  }, []);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="wrap nav">
          <a
            href={prefix + "#top"}
            className="logo"
            aria-label="MS. Siddiq Shah home"
          >
            MS<span>.</span>
          </a>
          <nav aria-label="Primary">
            {links.slice(0, -1).map((i) => (
              <a
                key={i.label}
                href={i.href}
                aria-current={
                  active === i.label.toLowerCase() ? "location" : undefined
                }
              >
                {i.label}
              </a>
            ))}
            <Link href="/lab" prefetch={false}>
              Lab
            </Link>
            <Link href="/notes">Notes</Link>
          </nav>
          <div className="tools">
            <button
              className="command"
              aria-label="Command palette (Ctrl or Cmd + K)"
              onClick={() => show(false)}
            >
              <Command size={14} /> K
            </button>
            <ThemeToggle />
            <a
              className="talk"
              href={prefix + "#contact"}
              aria-current={active === "contact" ? "location" : undefined}
            >
              Let’s talk <ArrowUpRight size={17} />
            </a>
            <button
              className="menu"
              aria-label="Open menu"
              onClick={() => show(true)}
            >
              <Menu />
            </button>
          </div>
        </div>
        <div className="progress" />
      </header>
      <dialog
        ref={dialog}
        onKeyDown={(e) => {
          if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
          e.preventDefault();
          const targets = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>("input,a"),
          );
          const i = targets.indexOf(document.activeElement as HTMLElement);
          targets[
            i + targets.length + (e.key === "ArrowDown" ? 1 : -1)
          ]?.focus();
        }}
        aria-label={menu ? "Navigation" : "Command palette"}
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="palette">
          <div className="between">
            <b>{menu ? "Menu" : "Jump to"}</b>
            <button aria-label="Close" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          <input
            aria-label="Search pages"
            placeholder="Search projects, lab, terminal…"
            value={search}
            ref={(el) => {
              if (
                el &&
                dialog.current?.open &&
                document.activeElement === document.body
              )
                el.focus();
            }}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing)
                dialog.current?.querySelector("a")?.click();
            }}
          />
          {!items.length && <p>No matching sections</p>}
          {items.map((i) => (
            <a
              key={i.label}
              href={i.href}
              download={i.href === resume}
              onClick={(e) => {
                dialog.current?.close();
                if (i.href === "#theme" || i.href === "#assistant") {
                  e.preventDefault();
                  document
                    .querySelector<HTMLButtonElement>(
                      i.href === "#theme"
                        ? ".tools button[aria-pressed]"
                        : ".ai-launch",
                    )
                    ?.click();
                }
              }}
            >
              {i.label}
              <ArrowUpRight size={18} />
            </a>
          ))}
        </div>
      </dialog>
    </>
  );
}
