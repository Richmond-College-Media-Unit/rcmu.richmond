const REPORT_PATH = "/report.html";
const ACCESS_PATH = "/__report-access";
const COOKIE_NAME = "rcmu_report_access";
const SESSION_SECONDS = 8 * 60 * 60;
const encoder = new TextEncoder();

function hex(bytes) {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function equalConstantTime(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function signature(secret, value) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}
function cookie(request) {
  const raw = request.headers.get("Cookie") || "";
  const item = raw.split(";").map((part) => part.trim()).find((part) => part.startsWith(COOKIE_NAME + "="));
  return item ? decodeURIComponent(item.slice(COOKIE_NAME.length + 1)) : "";
}
async function hasAccess(request, secret) {
  const value = cookie(request);
  const split = value.split(".");
  if (split.length !== 2 || !/^\d+$/.test(split[0])) return false;
  const expires = Number(split[0]);
  if (!Number.isSafeInteger(expires) || expires <= Math.floor(Date.now() / 1000)) return false;
  const expected = await signature(secret, split[0]);
  return equalConstantTime(expected, split[1]);
}
function page(error = "") {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Private Report | RCMU</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:22px;background:radial-gradient(circle at 80% 10%,#dceeff,transparent 35%),#f2f5fa;color:#172344;font:15px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}.card{width:min(100%,420px);padding:34px;background:#fff;border:1px solid #e2e8f1;border-radius:22px;box-shadow:0 22px 65px #14264c18} .mark{font-size:11px;letter-spacing:.16em;font-weight:800;color:#8f2445}h1{font-size:26px;margin:10px 0 5px;color:#101b3d}p{color:#66718a;margin:0 0 22px}label{display:block;font-size:13px;font-weight:700;margin-bottom:7px}input{width:100%;padding:13px 14px;border:1px solid #d6deea;border-radius:11px;font:inherit;outline:none}input:focus{border-color:#4679bd;box-shadow:0 0 0 3px #4679bd20}button{width:100%;margin-top:14px;padding:13px;border:0;border-radius:11px;background:#101b3d;color:white;font:700 14px system-ui;cursor:pointer}button:hover{background:#243c72}.error{color:#a52d3b;background:#fff0f2;padding:10px 12px;border-radius:9px;margin:0 0 15px;font-size:13px}.foot{font-size:11px;text-align:center;margin-top:18px;color:#8992a5}</style></head><body><main class="card"><div class="mark">RICHMOND COLLEGE MEDIA UNIT</div><h1>Private audit report</h1><p>This report is protected. Enter the access password to continue.</p>${error ? '<div class="error" role="alert">' + error + '</div>' : ""}<form method="post" action="${ACCESS_PATH}"><label for="password">Access password</label><input id="password" name="password" type="password" autocomplete="current-password" required autofocus><button type="submit">Unlock report</button></form><div class="foot">Private access · RCMU</div></main></body></html>`;
}
function html(body, status = 200, headers = {}) {
  return new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, private", "x-robots-tag": "noindex, nofollow, noarchive", "x-content-type-options": "nosniff", ...headers } });
}
export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  if (url.pathname !== REPORT_PATH && url.pathname !== ACCESS_PATH) return context.next();

  const secret = env.REPORT_PASSWORD;
  if (!secret) {
    return html("<!doctype html><html><body><h1>Report access is not configured</h1><p>Set the REPORT_PASSWORD secret in Cloudflare Pages project settings, then redeploy.</p></body></html>", 503);
  }

  if (url.pathname === ACCESS_PATH) {
    if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST", "cache-control": "no-store" } });
    const origin = request.headers.get("Origin");
    if (origin && new URL(origin).host !== url.host) return new Response("Forbidden", { status: 403 });
    const form = await request.formData();
    const supplied = String(form.get("password") || "");
    if (!supplied || supplied.length > 200 || !equalConstantTime(supplied, secret)) return html(page("Incorrect password. Please try again."), 401);
    const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
    const sig = await signature(secret, expires);
    return new Response(null, { status: 303, headers: {
      Location: REPORT_PATH,
      "Set-Cookie": `${COOKIE_NAME}=${expires}.${sig}; Path=${REPORT_PATH}; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`,
      "Cache-Control": "no-store"
    } });
  }

  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
  if (!(await hasAccess(request, secret))) return html(page(), 401);
  return context.next();
}
