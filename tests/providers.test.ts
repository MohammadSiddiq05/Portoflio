import { it, expect, vi, afterEach, beforeEach } from "vitest";
import { POST as ask } from "../src/app/api/ask/route";
import { POST as contact } from "../src/app/api/contact/route";
import { initial } from "../src/data/content";

const sql = vi.hoisted(() => vi.fn());
vi.mock("@/server/db", () => ({ db: () => sql }));
vi.mock("@/server/content", () => ({ getPublic: async () => initial }));
const origin = "https://portfolio.test";
function request(data: unknown) {
  return new Request(origin + "/api/test", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(data),
  });
}
const stub = vi.fn();
beforeEach(() => {
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  for (const [k, v] of Object.entries({
    SITE_URL: origin,
    AI_ENABLED: "true",
    AI_PROVIDER: "openai",
    OPENAI_API_KEY: "test-only",
    DATABASE_URL: "offline",
    TURNSTILE_SECRET: "local",
    NEXT_PUBLIC_CONTACT: "true",
    RESEND_API_KEY: "test-only",
    MAIL_FROM: "test@example.org",
    MAIL_TO: "test@example.org",
  }))
    vi.stubEnv(k, v);
  vi.stubGlobal("fetch", stub);
  sql.mockResolvedValue([{ hits: 1 }]);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.resetAllMocks();
});
it.each(["openai", "gemini"])(
  "streams only approved excerpts via %s",
  async (provider) => {
    vi.stubEnv("AI_PROVIDER", provider);
    vi.stubEnv("GEMINI_API_KEY", "gemini-test");
    vi.stubEnv("GEMINI_MODEL", "");
    const payload = JSON.stringify({
      choices: [
        { delta: { content: "0 0 1 fabricated claim https://invalid.test" } },
      ],
    });
    stub.mockResolvedValue(
      new Response("data: " + payload + "\n\ndata: [DONE]\n"),
    );
    const res = await ask(request({ question: "FlynGet Docker" }));
    const text = await res.text();
    const [url, init] = stub.mock.calls[0];
    expect(res.headers.get("content-type")).toBe("application/x-ndjson");
    if (provider === "gemini") {
      expect(url).toBe(
        "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      );
      expect(init.headers.Authorization).toBe("Bearer gemini-test");
      expect(JSON.parse(init.body)).toMatchObject({
        model: "gemini-3.1-flash-lite",
        stream: true,
        max_tokens: 32,
      });
    } else {
      expect(url).toBe("https://api.openai.com/v1/chat/completions");
      expect(init.headers.Authorization).toBe("Bearer test-only");
    }
    expect(text).not.toContain("fabricated");
    expect(text).not.toContain("invalid.test");
    expect(text).toContain("/projects/flynget");
    expect(text.trim().split("\n")).toHaveLength(2);
  },
);
it("never switches to OpenAI for missing Gemini credentials or quota failures", async () => {
  vi.stubEnv("AI_PROVIDER", "gemini");
  vi.stubEnv("GEMINI_API_KEY", "");
  const query = () => ask(request({ question: "education" }));
  expect((await query()).status).toBe(404);
  expect(stub).not.toHaveBeenCalled();
  vi.stubEnv("GEMINI_API_KEY", "gemini-test");
  stub.mockResolvedValue(new Response(null, { status: 429 }));
  expect(await (await query()).text()).toContain("Closest portfolio match");
  expect(stub).toHaveBeenCalledTimes(1);
});
it("avoids provider work on credential prompts and throttles at the limit", async () => {
  expect(
    await (await ask(request({ question: "admin password" }))).text(),
  ).toContain("couldn't confirm");
  sql.mockResolvedValue([{ hits: 7 }]);
  expect((await ask(request({ question: "Experience" }))).status).toBe(429);
  expect(stub).not.toHaveBeenCalled();
});
it("falls back when the assistant provider fails", async () => {
  stub.mockResolvedValue(new Response(null, { status: 503 }));
  expect(
    await (await ask(request({ question: "education" }))).text(),
  ).toContain("Closest portfolio match");
});
const inquiry = {
  id: crypto.randomUUID(),
  email: "demo@example.org",
  name: "Test",
  message: "A local inquiry",
  "cf-turnstile-response": "local",
};
it("requires valid contact data and verified hostname", async () => {
  expect((await contact(request({}))).status).toBe(400);
  stub.mockResolvedValue(
    Response.json({ success: true, action: "contact", hostname: "wrong.test" }),
  );
  expect((await contact(request(inquiry))).status).toBe(403);
  expect(stub).toHaveBeenCalledTimes(1);
});
it("stores before notification and skips duplicate delivery", async () => {
  const verified = () =>
    Response.json({
      success: true,
      action: "contact",
      hostname: "portfolio.test",
    });
  stub
    .mockResolvedValueOnce(verified())
    .mockResolvedValueOnce(new Response(null, { status: 400 }))
    .mockResolvedValueOnce(verified());
  sql
    .mockResolvedValueOnce([{ hits: 1 }])
    .mockResolvedValueOnce([{ id: inquiry.id }])
    .mockResolvedValueOnce([{ hits: 2 }])
    .mockResolvedValueOnce([]);
  expect((await contact(request(inquiry))).status).toBe(201);
  expect(sql.mock.calls[1][0].join("")).toContain("insert into messages");
  expect((await contact(request(inquiry))).status).toBe(200);
  expect(stub).toHaveBeenCalledTimes(3);
});
