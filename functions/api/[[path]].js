function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}

function fail(message, status = 400) {
  return json({ error: message }, status);
}

async function handle(request, env) {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  // Firebase remains the application database and authentication provider.
  // This Pages Function only verifies the reCAPTCHA token using the server secret.
  if (url.pathname !== "/api/recaptcha/verify" || method !== "POST") {
    return fail("Not found.", 404);
  }

  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      if (new URL(origin).host !== url.host) return fail("Invalid request origin.", 403);
    } catch {
      return fail("Invalid request origin.", 403);
    }
  }

  if (!env.RECAPTCHA_SECRET_KEY) {
    return fail("reCAPTCHA server secret is not configured.", 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid security verification request.", 400);
  }

  const token = String(body?.token || "");
  const action = String(body?.action || "");
  if (!token || token.length > 8192 || action !== "admin_login") {
    return fail("Invalid security verification request.", 400);
  }

  const form = new URLSearchParams({ secret: env.RECAPTCHA_SECRET_KEY, response: token });
  const remoteIp = request.headers.get("CF-Connecting-IP");
  if (remoteIp) form.set("remoteip", remoteIp);

  const googleResponse = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: form
  });

  if (!googleResponse.ok) {
    return fail("Google security verification is temporarily unavailable.", 502);
  }

  const result = await googleResponse.json();
  if (
    !result.success ||
    result.action !== "admin_login" ||
    result.hostname !== url.hostname ||
    Number(result.score) < 0.5
  ) {
    return json({ success: false, error: "Security verification failed. Please try again." }, 403);
  }

  return json({ success: true });
}

export async function onRequest(context) {
  try {
    return await handle(context.request, context.env);
  } catch (error) {
    console.error("RCMU reCAPTCHA verification error:", error);
    return fail("The security verification service could not complete this request.", 500);
  }
}
