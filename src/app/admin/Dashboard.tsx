"use client";
import { useEffect, useState } from "react";
import { contentSchema, type Content } from "@/data/content";
type Key = keyof Content;
type Records = Record<string, string>[];
type Snapshot = {
  version: number;
  content: Content;
  messages: Records;
  views: Records;
  audit: Records;
};
const templates = {
  projects: {
    title: "",
    slug: "",
    category: "",
    description: "",
    bullets: [],
    stack: [],
    image: "",
    links: [],
    study: {
      problem: "",
      solution: "",
      client: "",
      api: "",
      data: "",
      access: "",
      deployment: "",
      decision: "",
      limits: "",
      next: "",
    },
  },
  skills: { group: "", items: [], status: "Practice" },
  experience: { company: "", role: "", dates: "", bullets: [], stack: [] },
  education: { school: "", title: "", detail: "" },
  certifications: { title: "", file: "" },
  posts: { title: "", slug: "", topic: "", body: "", published: false },
};
async function request(path: string, method: string, value?: unknown) {
  const res = await fetch("/api/admin" + path, {
    method,
    headers: {
      "Content-Type": value instanceof File ? value.type : "application/json",
    },
    body: value instanceof File ? value : JSON.stringify(value),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Request failed");
  return data;
}
function Fields({
  record,
  onChange,
}: {
  record: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const [error, set] = useState("");
  return (
    <div className="grid gap-4">
      <p role="alert">{error}</p>
      {Object.entries(record).map(([key, v]) => {
        const change = (val: unknown) => onChange({ ...record, [key]: val });
        if (key === "links") {
          const links = v as Records;
          return (
            <fieldset key={key}>
              <legend>Project links</legend>
              {links.map((link, i) => (
                <div key={i}>
                  <Fields
                    record={link}
                    onChange={(l) =>
                      change(links.map((old, j) => (j === i ? l : old)))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Remove link?"))
                        change(links.filter((_, j) => i !== j));
                    }}
                  >
                    Remove link
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => change([...links, { label: "", url: "" }])}
              >
                + Add link
              </button>
            </fieldset>
          );
        }
        if (Array.isArray(v))
          return (
            <label key={key}>
              {key} (one per line)
              <textarea
                defaultValue={v.join("\n")}
                onChange={(e) =>
                  change(e.target.value.split("\n").filter(Boolean))
                }
              />
            </label>
          );
        if (typeof v === "object")
          return (
            <Fields
              key={key}
              record={v as Record<string, unknown>}
              onChange={change}
            />
          );
        if (typeof v === "boolean")
          return (
            <label key={key}>
              {key}
              <input
                type="checkbox"
                checked={v}
                onChange={(e) => change(e.target.checked)}
              />
            </label>
          );
        if (key === "status")
          return (
            <label key={key}>
              Status
              <select
                value={String(v)}
                onChange={(e) => change(e.target.value)}
              >
                {["Professional", "Practice", "Learning"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          );
        const upload = ["image", "resume", "file"].includes(key);
        return (
          <div key={key}>
            <label>
              {key}
              <textarea
                rows={key === "body" ? 14 : 2}
                value={String(v)}
                readOnly={upload}
                onChange={(e) => change(e.target.value)}
              />
            </label>
            {upload && (
              <label>
                Upload public {key}
                <input
                  type="file"
                  accept={
                    key === "image"
                      ? "image/jpeg,image/png,image/webp"
                      : key === "resume"
                        ? "application/pdf"
                        : "application/pdf,image/jpeg,image/png,image/webp"
                  }
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    set("Uploading…");
                    try {
                      change((await request("/upload", "POST", file)).url);
                      set("Uploaded. Save to attach.");
                    } catch {
                      set("Upload failed. Check the type and 4 MB limit.");
                    }
                  }}
                />
              </label>
            )}
          </div>
        );
      })}
    </div>
  );
}
export function Dashboard({ signed }: { signed: boolean }) {
  const [snap, load] = useState<Snapshot>(),
    [tab, choose] = useState<Key>("intro"),
    [q, search] = useState(""),
    [page, turn] = useState(0);
  const [draft, edit] = useState<{
      i: number;
      data: Record<string, unknown>;
    }>(),
    [status, say] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!signed) return;
    let live = true;
    request("", "GET")
      .then((v) => {
        if (live) load(v);
      })
      .catch(() => say("Could not load. Sign in again or refresh."));
    return () => {
      live = false;
    };
  }, [signed]);
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    say("");
    try {
      await fn();
    } catch (e) {
      say(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  if (!signed)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.currentTarget));
          run(async () => {
            await request("", "POST", data);
            location.reload();
          });
        }}
      >
        <h1>Sign in</h1>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        <label>
          Authenticator code
          <input
            name="otp"
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="[0-9]{6}"
            required
          />
        </label>
        <button className="btn" disabled={busy}>
          Sign in
        </button>
        <p role="alert">{status}</p>
      </form>
    );
  if (!snap) return <p>{status || "Loading workspace…"}</p>;
  const rows = (
    tab === "intro" ? [snap.content.intro] : snap.content[tab]
  ) as Record<string, unknown>[];
  function save(i: number, v?: Record<string, unknown>) {
    if (!snap) return;
    const items = rows.slice();
    if (v) items[i] = v;
    else if (confirm("Delete this entry and publish the change?"))
      items.splice(i, 1);
    else return;
    const result = contentSchema.safeParse({
      ...snap.content,
      [tab]: tab === "intro" ? v : items,
    });
    if (!result.success) {
      const err = result.error.issues[0];
      say(err.path.join(" / ") + " — " + err.message);
      return;
    }
    run(async () => {
      const { version } = await request("", "PUT", {
        version: snap.version,
        content: result.data,
      });
      load({ ...snap, version, content: result.data });
      edit(undefined);
      say("Saved revision " + version);
    });
  }
  function inbox(n: number) {
    if (!snap) return;
    run(async () => {
      const { messages } = await request(
        "?page=" + n + "&q=" + encodeURIComponent(q),
        "GET",
      );
      load({ ...snap, messages });
      turn(n);
    });
  }
  return (
    <>
      <div className="between">
        <h2>Workspace</h2>
        <button
          onClick={() =>
            run(async () => {
              await request("", "DELETE");
              location.reload();
            })
          }
        >
          Sign out
        </button>
      </div>
      <div className="filters">
        {(Object.keys(snap.content) as Key[]).map((k) => (
          <button
            key={k}
            aria-pressed={tab === k}
            onClick={() => {
              choose(k);
              edit(undefined);
              search("");
              say("");
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <p role="status">{busy ? "Working…" : status}</p>
      {draft ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save(draft.i, draft.data);
          }}
        >
          <Fields
            record={draft.data}
            onChange={(data) => edit({ ...draft, data })}
          />
          <p>{status}</p>
          <button className="btn" disabled={busy}>
            Save revision
          </button>
          <button type="button" onClick={() => edit(undefined)}>
            Cancel
          </button>
        </form>
      ) : (
        <>
          <input
            aria-label="Filter entries"
            type="search"
            placeholder="Filter entries or search inbox"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          {tab !== "intro" && (
            <button
              className="btn my-4"
              onClick={() => edit({ i: rows.length, data: templates[tab] })}
            >
              Add entry
            </button>
          )}
          <table className="w-full text-left">
            <thead>
              <tr>
                <th>Entry</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(
                (row, i) =>
                  JSON.stringify(row)
                    .toLowerCase()
                    .includes(q.toLowerCase()) && (
                    <tr key={i}>
                      <td>
                        {String(
                          row.title || row.company || row.group || row.name,
                        )}
                        {row.published === false ? " · Draft" : ""}
                      </td>
                      <td>
                        <button
                          className="p-3"
                          onClick={() => edit({ i, data: row })}
                        >
                          Edit
                        </button>
                        {tab !== "intro" && (
                          <button disabled={busy} onClick={() => save(i)}>
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ),
              )}
            </tbody>
          </table>
          {!rows.length && <p>No entries.</p>}
          <h2>Inbox</h2>
          <button onClick={() => inbox(0)}>Search inbox</button>
          {snap.messages.map((m) => (
            <details className="panel" key={m.id}>
              <summary>{m.name}</summary>
              {m.email} · {m.created} · {m.delivered ? "Emailed" : "Saved only"}
              <p>{m.message}</p>
            </details>
          ))}
          {!snap.messages.length && <p>No messages.</p>}
          <div className="between">
            <button disabled={!page} onClick={() => inbox(page - 1)}>
              Previous
            </button>
            <button
              disabled={snap.messages.length < 20}
              onClick={() => inbox(page + 1)}
            >
              Next
            </button>
          </div>
          <h2>Page views · 30 days</h2>
          {snap.views.length ? (
            snap.views.map((v) => (
              <p key={v.path}>
                {v.path} · {v.count}
              </p>
            ))
          ) : (
            <p>No views recorded.</p>
          )}
          <h2>Recent activity</h2>
          {snap.audit.map((v, i) => (
            <p key={i}>
              {v.created} · {v.action}
            </p>
          ))}
        </>
      )}
    </>
  );
}
