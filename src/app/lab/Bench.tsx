"use client";
import { useEffect, useState, useMemo } from "react";
import {
  Network,
  Layers,
  Gauge,
  Waypoints,
  Database,
  BrainCircuit,
} from "lucide-react";
import { balance, experiments, searchTrace, retrieveChunks } from "./models";

function Range({
  label,
  value,
  max,
  set,
}: {
  label: string;
  value: number;
  max: number;
  set: (n: number) => void;
}) {
  return (
    <label>
      {label} · {value}
      <input
        type="range"
        min={1}
        max={max}
        value={value}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
function Balancer() {
  const [online, toggle] = useState([true, true, true]),
    [least, mode] = useState(false),
    [rate, set] = useState(6),
    [running, run] = useState(true);
  const [state, update] = useState({
    jobs: [[], [], []] as number[][],
    totals: [0, 0, 0],
    cursor: 0,
  });
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (!document.hidden) update((s) => balance(s, online, least, rate));
    }, 1000);
    return () => clearInterval(timer);
  }, [online, least, rate, running]);
  return (
    <>
      <p>
        Compare sequential routing with routing to the least busy server. Stop a
        node to drop its active jobs and redirect new requests.
      </p>
      <div className="filters">
        {["Round robin", "Least connections"].map((v, i) => (
          <button
            key={v}
            aria-pressed={least === !!i}
            onClick={() => mode(!!i)}
          >
            {v}
          </button>
        ))}
        <button onClick={() => run(!running)}>
          {running ? "Pause" : "Run"}
        </button>
      </div>
      <Range label="Requests / second" value={rate} max={30} set={set} />
      {online.map((up, i) => (
        <div className="bench-row" key={i}>
          <div>
            <strong>
              Node 0{i + 1} · {[2, 4, 7][i]}s service
            </strong>
            <progress
              max={Math.max(1, ...state.totals)}
              value={state.totals[i]}
            />
            {up ? state.jobs[i].length + " active" : "Offline"} ·{" "}
            {state.totals[i]} routed
          </div>
          <button
            onClick={() => {
              toggle(online.map((v, j) => (i === j ? !v : v)));
              if (up)
                update((s) => ({
                  ...s,
                  jobs: s.jobs.map((q, j) => (j === i ? [] : q)),
                }));
            }}
          >
            {up ? "Stop" : "Restore"} {i + 1}
          </button>
        </div>
      ))}
      {!online.some(Boolean) && <p role="status">503 · No healthy servers</p>}
    </>
  );
}
function Cache() {
  const [expires, save] = useState(0),
    [now, tick] = useState(0),
    [hits, hit] = useState(0),
    [misses, miss] = useState(0),
    [result, set] = useState("");
  const remaining = Math.max(0, Math.ceil((expires - now) / 1000));
  useEffect(() => {
    if (!remaining) return;
    const timer = setTimeout(() => tick(Date.now()), 1000);
    return () => clearTimeout(timer);
  }, [remaining, expires]);
  function read() {
    const time = Date.now();
    tick(time);
    if (time < expires) {
      hit(hits + 1);
      set("Hit · Redis returned the value in 4 ms");
    } else {
      miss(misses + 1);
      save(time + 10000);
      set("Miss · Database read and cache fill in 84 ms");
    }
  }
  return (
    <>
      <p>
        Cache-aside · Read the same key twice, then let its ten-second lifetime
        expire. Only a miss reaches PostgreSQL.
      </p>
      <div className="bench-row">
        <code>GET /products/42</code>
        <button onClick={read}>Request</button>
      </div>
      <progress max={10} value={remaining} />
      <p>
        Redis · {remaining}s left · {hits} hits / {misses} misses
      </p>
      <output>{result || "Empty cache"}</output>
      <p>
        Cache hit 4 ms · Uncached database read 80 ms · Miss adds 4 ms for cache
        access.
      </p>
      <button
        onClick={() => {
          save(0);
          set("Key expired");
        }}
      >
        Expire key
      </button>
    </>
  );
}
function Limiter() {
  const [limit, set] = useState(5),
    [now, tick] = useState(0),
    [accepted, record] = useState<number[]>([]),
    [rejected, reject] = useState(0),
    [last, status] = useState("Ready");
  const active = accepted.filter((t) => t > now - 10000).length;
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => tick(Date.now()), 250);
    return () => clearInterval(timer);
  }, [active]);
  function send(n: number) {
    const time = Date.now(),
      free = Math.max(
        0,
        limit - accepted.filter((t) => t > time - 10000).length,
      ),
      count = Math.min(free, n);
    tick(time);
    record([...accepted, ...Array(count).fill(time)]);
    reject(rejected + n - count);
    status(n > count ? "HTTP 429 · Too many requests" : "HTTP 200 · Allowed");
  }
  return (
    <>
      <p>
        Sliding window · Each accepted request occupies one slot for ten
        seconds. Rejections do not extend the window.
      </p>
      <Range label="Limit per 10 seconds" max={20} value={limit} set={set} />
      <progress max={limit} value={Math.min(limit, active)} />
      <p>
        {Math.max(0, limit - active)} available · {accepted.length} allowed ·{" "}
        {rejected} rejected
      </p>
      <div className="filters">
        <button onClick={() => send(1)}>Send one</button>
        <button onClick={() => send(10)}>Burst ×10</button>
      </div>
      <output>{last}</output>
    </>
  );
}
function Steps({ steps }: { steps: string[][] }) {
  const [step, set] = useState(0),
    [run, play] = useState(false);
  useEffect(() => {
    if (!run || step === steps.length - 1) return;
    const timer = setTimeout(() => set(step + 1), 1100);
    return () => clearTimeout(timer);
  }, [run, step, steps.length]);
  return (
    <>
      <div className="flow-path">
        {steps.map(([name], i) => (
          <button
            key={name}
            aria-pressed={step === i}
            onClick={() => {
              play(false);
              set(i);
            }}
          >
            {i + 1} · {name}
          </button>
        ))}
      </div>
      <output key={step}>{steps[step][1]}</output>
      <button
        onClick={() => {
          if (step === steps.length - 1) set(0);
          play(!run || step === steps.length - 1);
        }}
      >
        {run && step < steps.length - 1 ? "Pause" : "Play flow"}
      </button>
    </>
  );
}
function Lifecycle() {
  const [cached, hit] = useState(false);
  return (
    <>
      <label className="flex items-center">
        <input type="checkbox" checked={cached} onChange={() => hit(!cached)} />{" "}
        Serve from application cache
      </label>
      <Steps
        key={String(cached)}
        steps={[
          ["Client", "The browser requests a product by ID."],
          ["CDN", "The edge forwards this uncached dynamic request."],
          [
            "Gateway",
            "Validate the request, apply quotas and route it to the product service.",
          ],
          [
            "Backend",
            "Check access and build a cache key for the requested product.",
          ],
          [
            "Cache",
            cached
              ? "A matching value is available. Skip the database."
              : "No entry exists. Continue to persistent storage.",
          ],
          ...(cached
            ? []
            : [["Database", "Read the product by ID and populate the cache."]]),
          [
            "Response",
            "The backend returns JSON through the gateway and CDN to the client.",
          ],
        ]}
      />
    </>
  );
}
function Index() {
  const [key, set] = useState(57);
  return (
    <>
      <p>
        Find a key in 64 ordered rows. A binary search models an ordered index.
        An actual database planner also considers page reads and index
        maintenance.
      </p>
      <Range label="Target ID" max={64} value={key} set={set} />
      {[false, true].map((indexed) => {
        const trace = searchTrace(key, indexed);
        return (
          <div key={String(indexed)}>
            <strong>
              {indexed ? "Indexed lookup" : "Sequential scan"} · {trace.length}{" "}
              comparisons
            </strong>
            <div className="row-grid" aria-hidden key={key}>
              {Array.from({ length: 64 }, (_, i) => (
                <i
                  key={i}
                  className={
                    i + 1 === key
                      ? "target"
                      : trace.includes(i + 1)
                        ? "visited"
                        : ""
                  }
                  style={{ animationDelay: trace.indexOf(i + 1) * 12 + "ms" }}
                />
              ))}
            </div>
            <small>{indexed ? trace.join(" → ") : "1 through " + key}</small>
          </div>
        );
      })}
    </>
  );
}
function Rag() {
  const [doc, write] = useState(
      "FlynGet connects buyers with travelers. WebTracker uses Neon PostgreSQL. Real Estate Marketplace supports saved properties.",
    ),
    [q, ask] = useState("Which project uses PostgreSQL?");
  const ranks = useMemo(() => retrieveChunks(doc, q), [doc, q]);
  const context = ranks.filter((r) => r.score > 0).slice(0, 2);
  const first = ranks.find((r) => r.id === 1);
  return (
    <>
      <p>
        Local model · Inspect normalized word-count embeddings and cosine
        similarity. The final step simulates an LLM with an extractive template.
        Nothing leaves this page.
      </p>
      <label>
        Source document
        <textarea
          rows={3}
          maxLength={600}
          value={doc}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <label>
        Question
        <input
          maxLength={140}
          value={q}
          onChange={(e) => ask(e.target.value)}
        />
      </label>
      <Steps
        key={doc + "|" + q}
        steps={[
          ["Ingest", doc || "Enter a document"],
          [
            "Chunk",
            ranks
              .slice()
              .sort((a, b) => a.id - b.id)
              .map((r) => r.id + ". " + r.text)
              .join("\n") || "No chunks",
          ],
          [
            "Embed",
            first
              ? "Chunk 1 · [" +
                first.vector.map((v) => v.toFixed(2)).join(", ") +
                "]"
              : "Empty vocabulary",
          ],
          [
            "Retrieve",
            ranks
              .map((r) => "Chunk " + r.id + " · " + r.score.toFixed(3))
              .join("\n") || "No matches",
          ],
          ["Context", context.map((r) => r.text).join("\n") || "No overlap"],
          [
            "Generate",
            context.length
              ? "According to the document, " +
                context[0].text +
                ". [" +
                context[0].id +
                "]"
              : "Insufficient evidence.",
          ],
        ]}
      />
    </>
  );
}

const demos = [Balancer, Cache, Limiter, Lifecycle, Index, Rag];
export function Bench() {
  const [index, set] = useState(0);
  useEffect(() => {
    function select() {
      const match = location.hash.match(/^#demo-([1-6])$/);
      if (match) set(Number(match[1]) - 1);
    }
    const frame = requestAnimationFrame(select);
    window.addEventListener("hashchange", select);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", select);
    };
  }, []);
  const Demo = demos[index];
  return (
    <div className="workbench">
      <div className="lab-tabs">
        {[Network, Layers, Gauge, Waypoints, Database, BrainCircuit].map(
          (Icon, i) => (
            <button
              key={i}
              aria-pressed={index === i}
              onClick={() => {
                set(i);
                history.replaceState(null, "", "#demo-" + (i + 1));
              }}
            >
              <Icon size={19} />
              {experiments[i]}
            </button>
          ),
        )}
      </div>
      <section className="bench">
        <span className="label">
          Experiment 0{index + 1} / Simulated metrics
        </span>
        <h2>{experiments[index]}</h2>
        <Demo />
      </section>
    </div>
  );
}
