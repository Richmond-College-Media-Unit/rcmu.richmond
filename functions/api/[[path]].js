const SESSION_COOKIE = "rcmu_session";
const SESSION_DAYS = 7;
const encoder = new TextEncoder();

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
}
function fail(message, status = 400) { return json({ error: message }, status); }
function now() { return new Date().toISOString(); }
function uuid() { return crypto.randomUUID(); }
function bytesToHex(bytes) { return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join(""); }
async function digest(value) { return bytesToHex(await crypto.subtle.digest("SHA-256", encoder.encode(value))); }
function cookieValue(request, name) {
  const raw = request.headers.get("Cookie") || "";
  const item = raw.split(";").map(x => x.trim()).find(x => x.startsWith(name + "="));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : "";
}
function cookieHeader(value, maxAge) {
  return `${SESSION_COOKIE}=${encodeURIComponent(value)}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
function clearCookie() { return cookieHeader("", 0); }
function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}
async function requireAdmin(request, env) {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token) return null;
  const tokenHash = await digest(token);
  const row = await env.DB.prepare(`SELECT u.id, u.email, u.role FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1 LIMIT 1`).bind(tokenHash, now()).first();
  return row || null;
}
async function hashPassword(password, saltHex, iterations = 310000) {
  const salt = Uint8Array.from(saltHex.match(/.{2}/g).map(x => parseInt(x, 16)));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return bytesToHex(bits);
}
async function readJson(request) {
  try { return await request.json(); } catch { return null; }
}
function memberOut(row) {
  let extra = {}; try { extra = JSON.parse(row.data_json || "{}"); } catch {}
  return { ...extra, id: row.id, name: row.name || extra.name || "", role: row.role || extra.role || "Member", grade: row.grade || extra.grade || "", indexNo: row.index_no || extra.indexNo || "", order: row.order_index ?? extra.order ?? null, createdAt: row.created_at || extra.createdAt || null, updatedAt: row.updated_at || extra.updatedAt || null };
}
function newsOut(row) {
  let extra = {}; try { extra = JSON.parse(row.data_json || "{}"); } catch {}
  return { ...extra, id: row.id, headline: row.headline, date: row.publish_date || "", link: row.link || "", description: row.description || "", published: !!row.published, imageUrl: row.image_key ? `/api/media/${encodeURIComponent(row.image_key)}` : (row.legacy_image_url || extra.imageUrl || ""), imagePath: row.image_key || "" };
}
async function saveMember(env, id, data, insert = false) {
  const stamp = now();
  const existing = await env.DB.prepare("SELECT data_json,created_at FROM members WHERE id=?").bind(id).first();
  const old = existing?.data_json ? JSON.parse(existing.data_json) : {};
  const merged = { ...old, ...data, id };
  const values = [String(data.name || merged.name || "").trim(), String(data.role || merged.role || "Member"), String(data.grade || merged.grade || ""), String(data.indexNo || merged.indexNo || ""), Number.isFinite(Number(data.order ?? merged.order)) ? Number(data.order ?? merged.order) : null, JSON.stringify(merged), existing?.created_at || stamp, stamp, id];
  await env.DB.prepare(`INSERT INTO members (name,role,grade,index_no,order_index,data_json,created_at,updated_at,id) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,role=excluded.role,grade=excluded.grade,index_no=excluded.index_no,order_index=excluded.order_index,data_json=excluded.data_json,updated_at=excluded.updated_at`).bind(...values).run();
}
async function saveNews(env, id, data) {
  const stamp = now();
  const existing = await env.DB.prepare("SELECT data_json,created_at,image_key,legacy_image_url FROM news WHERE id=?").bind(id).first();
  const old = existing?.data_json ? JSON.parse(existing.data_json) : {};
  const merged = { ...old, ...data, id };
  const imageKey = data.imagePath || existing?.image_key || null;
  const imageUrl = data.imageUrl || existing?.legacy_image_url || null;
  await env.DB.prepare(`INSERT INTO news (id,headline,publish_date,link,description,published,image_key,legacy_image_url,data_json,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET headline=excluded.headline,publish_date=excluded.publish_date,link=excluded.link,description=excluded.description,published=excluded.published,image_key=excluded.image_key,legacy_image_url=excluded.legacy_image_url,data_json=excluded.data_json,updated_at=excluded.updated_at`).bind(id, String(data.headline || merged.headline || "").trim(), data.date || merged.date || null, data.link || "", data.description || "", data.published ? 1 : 0, imageKey, imageUrl, JSON.stringify(merged), existing?.created_at || stamp, stamp).run();
}

async function ensureSchema(env) {
  const statements = [
    `CREATE TABLE IF NOT EXISTS admin_users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, password_salt TEXT NOT NULL, password_iterations INTEGER NOT NULL DEFAULT 310000, role TEXT NOT NULL DEFAULT 'admin', active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS admin_sessions (id TEXT PRIMARY KEY, admin_user_id TEXT NOT NULL, token_hash TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL, created_at TEXT NOT NULL, FOREIGN KEY(admin_user_id) REFERENCES admin_users(id) ON DELETE CASCADE)`,
    `CREATE TABLE IF NOT EXISTS members (id TEXT PRIMARY KEY, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'Member', grade TEXT DEFAULT '', index_no TEXT DEFAULT '', order_index INTEGER, data_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS news (id TEXT PRIMARY KEY, headline TEXT NOT NULL, publish_date TEXT, link TEXT DEFAULT '', description TEXT DEFAULT '', published INTEGER NOT NULL DEFAULT 0, image_key TEXT, legacy_image_url TEXT, data_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS migration_log (id INTEGER PRIMARY KEY AUTOINCREMENT, source TEXT NOT NULL, record_type TEXT NOT NULL, record_count INTEGER NOT NULL DEFAULT 0, completed_at TEXT NOT NULL, notes TEXT DEFAULT '')`,
    `CREATE TABLE IF NOT EXISTS applications (id TEXT PRIMARY KEY, full_name TEXT NOT NULL, grade TEXT NOT NULL, index_no TEXT NOT NULL, contact_number TEXT NOT NULL, email TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'Pending', added_to_members INTEGER NOT NULL DEFAULT 0, member_id TEXT, data_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE INDEX IF NOT EXISTS idx_admin_sessions_token_expiry ON admin_sessions(token_hash, expires_at)`,
    `CREATE INDEX IF NOT EXISTS idx_members_index_no ON members(index_no)`,
    `CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications(created_at)`
  ];
  for (const sql of statements) await env.DB.prepare(sql).run();
}

async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method.toUpperCase();

  // Verify reCAPTCHA v3 before Cloudflare administrator sign-in.
  if (path === "/api/recaptcha/verify" && method === "POST") {
    if (!sameOrigin(request)) return fail("Invalid request origin.", 403);
    if (!env.RECAPTCHA_SECRET_KEY) return fail("reCAPTCHA server secret is not configured.", 503);
    const body = await readJson(request);
    const token = String(body?.token || "");
    const action = String(body?.action || "");
    if (!token || token.length > 8192 || action !== "admin_login") return fail("Invalid security verification request.", 400);
    const form = new URLSearchParams({ secret: env.RECAPTCHA_SECRET_KEY, response: token });
    const remoteIp = request.headers.get("CF-Connecting-IP");
    if (remoteIp) form.set("remoteip", remoteIp);
    const googleResponse = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: form
    });
    if (!googleResponse.ok) return fail("Google security verification is temporarily unavailable.", 502);
    const result = await googleResponse.json();
    const hostname = new URL(request.url).hostname;
    if (!result.success || result.action !== "admin_login" || result.hostname !== hostname || Number(result.score) < 0.5) {
      return json({ success: false, error: "Security verification failed. Please try again." }, 403);
    }
    return json({ success: true });
  }

  if (!env.DB || !env.MEDIA) return fail("Cloudflare D1 or R2 binding is missing. Configure DB and MEDIA.", 503);
  try { await ensureSchema(env); } catch (error) { console.error("RCMU D1 schema error:", error); return fail("Cloudflare D1 tables could not be initialized. Check the DB binding and database permissions.", 503); }
  if (!["GET", "HEAD", "OPTIONS"].includes(method) && !sameOrigin(request)) return fail("Invalid request origin.", 403);

  if (path === "/api/health" && method === "GET") {
    try { await env.DB.prepare("SELECT 1").first(); return json({ ok: true, service: "RCMU Cloudflare API" }); } catch { return fail("D1 database is not ready.", 503); }
  }

  if (path === "/api/auth/login" && method === "POST") {
    if (!sameOrigin(request)) return fail("Invalid request origin.", 403);
    const body = await readJson(request);
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");
    if (!email || password.length < 1 || password.length > 200) return fail("Enter your email and password.");
    const user = await env.DB.prepare("SELECT * FROM admin_users WHERE email=? AND active=1 LIMIT 1").bind(email).first();
    if (!user) return fail("Email or password is incorrect.", 401);
    const candidate = await hashPassword(password, user.password_salt, user.password_iterations);
    if (candidate !== user.password_hash) return fail("Email or password is incorrect.", 401);
    const token = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
    const expiry = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
    await env.DB.prepare("INSERT INTO admin_sessions (id,admin_user_id,token_hash,expires_at,created_at) VALUES (?,?,?,?,?)").bind(uuid(), user.id, await digest(token), expiry, now()).run();
    return json({ ok: true, user: { email: user.email } }, 200, { "set-cookie": cookieHeader(token, SESSION_DAYS * 86400) });
  }

  if (path === "/api/auth/logout" && method === "POST") {
    if (!sameOrigin(request)) return fail("Invalid request origin.", 403);
    const token = cookieValue(request, SESSION_COOKIE);
    if (token) await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash=?").bind(await digest(token)).run();
    return json({ ok: true }, 200, { "set-cookie": clearCookie() });
  }

  if (path === "/api/auth/me" && method === "GET") {
    const user = await requireAdmin(request, env);
    return user ? json({ authenticated: true, user: { email: user.email } }) : json({ authenticated: false }, 401);
  }

  if (path === "/api/admin/bootstrap" && method === "POST") {
    if (!sameOrigin(request)) return fail("Invalid request origin.", 403);
    if (!env.RCMU_BOOTSTRAP_SECRET) return fail("Bootstrap secret is not configured.", 503);
    const body = await readJson(request);
    if (!body || body.secret !== env.RCMU_BOOTSTRAP_SECRET) return fail("Invalid setup authorization.", 403);
    const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM admin_users").first();
    if (Number(count?.total || 0) !== 0) return fail("An administrator has already been created.", 409);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 200) return fail("Use a valid email and a password of at least 12 characters.");
    const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
    const iterations = 310000;
    const hash = await hashPassword(password, salt, iterations);
    await env.DB.prepare("INSERT INTO admin_users (id,email,password_hash,password_salt,password_iterations,role,active,created_at,updated_at) VALUES (?,?,?,?,?,'admin',1,?,?)").bind(uuid(), email, hash, salt, iterations, now(), now()).run();
    return json({ ok: true, message: "Administrator created. Remove the bootstrap secret from Worker secrets now." }, 201);
  }

  if (path.startsWith("/api/media/") && method === "GET") {
    const key = decodeURIComponent(path.slice("/api/media/".length));
    if (!key || key.includes("..")) return fail("Invalid image key.", 400);
    const object = await env.MEDIA.get(key);
    if (!object) return fail("Image not found.", 404);
    const headers = new Headers({ "cache-control": "public, max-age=86400", "etag": object.httpEtag });
    object.writeHttpMetadata(headers);
    headers.set("x-content-type-options", "nosniff");
    return new Response(object.body, { headers });
  }

  const user = await requireAdmin(request, env);
  const adminOnly = async () => user ? null : fail("Administrator sign-in required.", 401);

  if (path === "/api/admin/import" && method === "POST") {
    const denied = await adminOnly(); if (denied) return denied;
    const body = await readJson(request);
    if (!body || !Array.isArray(body.members) || !Array.isArray(body.news)) return fail("Provide members and news arrays.");
    if (body.members.length > 5000 || body.news.length > 5000) return fail("Import is limited to 5,000 members and 5,000 news records per request.", 413);
    let memberCount = 0, newsCount = 0;
    for (const item of body.members) {
      if (!item || !String(item.id || "").trim() || !String(item.name || item.fullName || "").trim()) continue;
      await saveMember(env, String(item.id), item, true); memberCount++;
    }
    for (const item of body.news) {
      if (!item || !String(item.id || "").trim() || !String(item.headline || "").trim()) continue;
      await saveNews(env, String(item.id), item); newsCount++;
    }
    await env.DB.prepare("INSERT INTO migration_log (source,record_type,record_count,completed_at,notes) VALUES (?,?,?,?,?)").bind("firestore-json","members",memberCount,now(),"Imported via authenticated admin API").run();
    await env.DB.prepare("INSERT INTO migration_log (source,record_type,record_count,completed_at,notes) VALUES (?,?,?,?,?)").bind("firestore-json","news",newsCount,now(),"Imported via authenticated admin API").run();
    return json({ ok: true, imported: { members: memberCount, news: newsCount }, note: "Existing records with matching IDs were updated; records absent from this import were not deleted." });
  }

  if (path === "/api/members" && method === "GET") {
    const rows = await env.DB.prepare("SELECT * FROM members ORDER BY COALESCE(order_index,9999), name").all();
    return json({ items: (rows.results || []).map(memberOut) });
  }
  if (path === "/api/members" && (method === "POST" || method === "PUT")) {
    const denied = await adminOnly(); if (denied) return denied;
    const body = await readJson(request);
    if (!body || !String(body.name || "").trim()) return fail("Member name is required.");
    const id = String(body.id || uuid());
    await saveMember(env, id, body);
    return json({ ok: true, item: memberOut(await env.DB.prepare("SELECT * FROM members WHERE id=?").bind(id).first()) }, 201);
  }
  const memberMatch = path.match(/^\/api\/members\/([^/]+)$/);
  if (memberMatch && method === "DELETE") {
    const denied = await adminOnly(); if (denied) return denied;
    await env.DB.prepare("DELETE FROM members WHERE id=?").bind(decodeURIComponent(memberMatch[1])).run();
    return json({ ok: true });
  }

  if (path === "/api/news" && method === "GET") {
    const adminView = url.searchParams.get("admin") === "1";
    if (adminView && !user) return fail("Administrator sign-in required.", 401);
    const rows = await env.DB.prepare(`SELECT * FROM news ${adminView ? "" : "WHERE published=1"} ORDER BY publish_date DESC`).all();
    return json({ items: (rows.results || []).map(newsOut) });
  }
  if (path === "/api/news" && (method === "POST" || method === "PUT")) {
    const denied = await adminOnly(); if (denied) return denied;
    const body = await readJson(request);
    if (!body || !String(body.headline || "").trim()) return fail("News headline is required.");
    const id = String(body.id || uuid());
    await saveNews(env, id, body);
    return json({ ok: true, item: newsOut(await env.DB.prepare("SELECT * FROM news WHERE id=?").bind(id).first()) }, 201);
  }
  const newsMatch = path.match(/^\/api\/news\/([^/]+)$/);
  if (newsMatch && method === "DELETE") {
    const denied = await adminOnly(); if (denied) return denied;
    const id = decodeURIComponent(newsMatch[1]);
    const row = await env.DB.prepare("SELECT image_key FROM news WHERE id=?").bind(id).first();
    if (row?.image_key) await env.MEDIA.delete(row.image_key);
    await env.DB.prepare("DELETE FROM news WHERE id=?").bind(id).run();
    return json({ ok: true });
  }


  // Join RCMU applications are stored only in Cloudflare D1.
  if (path.startsWith("/api/applications")) {
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY, full_name TEXT NOT NULL, grade TEXT NOT NULL, index_no TEXT NOT NULL,
      contact_number TEXT NOT NULL, email TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'Pending',
      added_to_members INTEGER NOT NULL DEFAULT 0, member_id TEXT, data_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    )`).run();
    if (path === "/api/applications" && method === "POST") {
      const body = await readJson(request);
      const fullName=String(body?.fullName||"").trim(),grade=String(body?.grade||"").trim(),indexNo=String(body?.indexNo||"").trim(),contactNumber=String(body?.contactNumber||"").trim(),email=String(body?.email||"").trim();
      if(!fullName||fullName.length>120||!grade||!/^([6-9]|1[0-3])$/.test(grade)||!/^\\d{4}$/.test(indexNo)||!contactNumber||contactNumber.length>30||email.length>120)return fail("Please provide valid application details.");
      const id=uuid(),stamp=now(),data={fullName,grade,indexNo,contactNumber,email,status:"Pending",addedToMembers:false};
      await env.DB.prepare("INSERT INTO applications (id,full_name,grade,index_no,contact_number,email,status,data_json,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(id,fullName,grade,indexNo,contactNumber,email,"Pending",JSON.stringify(data),stamp,stamp).run();
      return json({ok:true,id},201);
    }
    if (path === "/api/applications" && method === "GET") {
      if(url.searchParams.get("admin")!=="1"||!user)return fail("Administrator sign-in required.",401);
      const rows=await env.DB.prepare("SELECT * FROM applications ORDER BY created_at DESC").all();
      return json({items:(rows.results||[]).map(row=>({...JSON.parse(row.data_json||"{}"),id:row.id,fullName:row.full_name,grade:row.grade,indexNo:row.index_no,contactNumber:row.contact_number,email:row.email||"",status:row.status,addedToMembers:!!row.added_to_members,memberId:row.member_id,createdAt:row.created_at,updatedAt:row.updated_at}))});
    }
    if(path.startsWith("/api/applications/")){
      const parts=path.slice("/api/applications/".length).split("/"),id=decodeURIComponent(parts[0]||""),action=parts[1]||"";
      const denied=await adminOnly();if(denied)return denied;
      const row=await env.DB.prepare("SELECT * FROM applications WHERE id=?").bind(id).first();
      if(!row)return fail("Application not found.",404);
      if(action==="add-to-members"&&method==="POST"){
        if(row.added_to_members||row.member_id)return fail("This applicant has already been added to Members.",409);
        const duplicate=await env.DB.prepare("SELECT id FROM members WHERE index_no=? LIMIT 1").bind(row.index_no).first();
        if(duplicate)return fail("A member with this index number is already in the Members Directory.",409);
        const memberId="application_"+id;
        await saveMember(env,memberId,{name:row.full_name,role:"Member",grade:row.grade,indexNo:row.index_no,contactNumber:row.contact_number,sourceApplicationId:id});
        await env.DB.prepare("UPDATE applications SET status='Accepted',added_to_members=1,member_id=?,updated_at=? WHERE id=?").bind(memberId,now(),id).run();
        return json({ok:true,memberId});
      }
      if(method==="PUT"){
        const body=await readJson(request),status=String(body?.status||"");
        if(!["Pending","Reviewed","Accepted","Declined"].includes(status))return fail("Invalid application status.");
        await env.DB.prepare("UPDATE applications SET status=?,updated_at=? WHERE id=?").bind(status,now(),id).run();return json({ok:true});
      }
      if(method==="DELETE"){await env.DB.prepare("DELETE FROM applications WHERE id=?").bind(id).run();return json({ok:true});}
    }
  }

  if (path === "/api/uploads" && method === "POST") {
    const denied = await adminOnly(); if (denied) return denied;
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > 8 * 1024 * 1024 || !/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return fail("Choose a JPG, PNG, WEBP or GIF image up to 8 MB.");
    const key = `uploads/${new Date().toISOString().slice(0,10)}/${uuid()}`;
    await env.MEDIA.put(key, file.stream(), { httpMetadata: { contentType: file.type, cacheControl: "public, max-age=86400" } });
    return json({ ok: true, key, url: `/api/media/${encodeURIComponent(key)}` }, 201);
  }

  return fail("Not found.", 404);
}
export async function onRequest(context) {
  try { return await handle(context.request, context.env); }
  catch (error) { console.error("RCMU API error:", error); return fail("The server could not complete this request.", 500); }
}
