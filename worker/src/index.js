// Minimal GitHub OAuth proxy for Decap/Sveltia CMS.
//
// Deploy with `npm run deploy` from the worker/ directory. Before deploying:
//   wrangler secret put GITHUB_CLIENT_ID
//   wrangler secret put GITHUB_CLIENT_SECRET
//   (optional) wrangler secret put ALLOWED_ORIGIN   (defaults to the site URL)
//
// In your GitHub OAuth App, set the callback URL to:
//   https://<worker-name>.<subdomain>.workers.dev/callback

const SCOPE = "repo,user";
const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		const clientId = env.GITHUB_CLIENT_ID;
		const clientSecret = env.GITHUB_CLIENT_SECRET;
		const allowedOrigin = env.ALLOWED_ORIGIN || "https://prabeershakya.github.io";

		if (!clientId || !clientSecret) {
			return new Response(
				"Worker is not configured: missing GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET secrets.",
				{
					status: 500,
				},
			);
		}

		// Basic origin guard: only the site (or direct navigation) may use this worker.
		const origin = request.headers.get("Origin") || request.headers.get("Referer") || "";
		if (origin && !origin.startsWith(allowedOrigin)) {
			return new Response("Forbidden: origin not allowed.", { status: 403 });
		}

		// Step 1: CMS opens this URL. We issue a signed state and redirect to GitHub.
		if (url.pathname === "/auth") {
			const state = await signState(env, { t: Date.now() });
			const redirectUri = `${url.origin}/callback`;
			const authUrl =
				`https://github.com/login/oauth/authorize` +
				`?client_id=${encodeURIComponent(clientId)}` +
				`&redirect_uri=${encodeURIComponent(redirectUri)}` +
				`&scope=${encodeURIComponent(SCOPE)}` +
				`&state=${encodeURIComponent(state)}`;
			return Response.redirect(authUrl, 302);
		}

		// Step 2: GitHub redirects here with ?code=...&state=...
		// We verify the state, exchange the code for a token, and hand it back
		// to the CMS popup via postMessage (targeted at the site origin).
		if (url.pathname === "/callback") {
			const code = url.searchParams.get("code");
			const state = url.searchParams.get("state");
			const error = url.searchParams.get("error");

			if (error) {
				return oauthResponse(allowedOrigin, {
					provider: "github",
					error,
					error_description: url.searchParams.get("error_description"),
				});
			}
			if (!code || !state) {
				return new Response("Missing ?code or ?state parameter.", { status: 400 });
			}
			if (!(await verifyState(env, state))) {
				return new Response("Invalid or expired state. Restart the login flow.", { status: 400 });
			}

			const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
				method: "POST",
				headers: { Accept: "application/json", "Content-Type": "application/json" },
				body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
			});
			const data = await tokenRes.json();

			if (data.error || !data.access_token) {
				return oauthResponse(allowedOrigin, {
					provider: "github",
					error: data.error || "token_exchange_failed",
					error_description: data.error_description,
				});
			}

			return oauthResponse(allowedOrigin, { provider: "github", token: data.access_token });
		}

		// CORS preflight (not strictly needed for the popup flow, but harmless).
		if (request.method === "OPTIONS") {
			return new Response(null, {
				status: 204,
				headers: corsHeaders(allowedOrigin),
			});
		}

		return new Response("Not found. Try /auth", {
			status: 404,
			headers: corsHeaders(allowedOrigin),
		});
	},
};

function corsHeaders(origin) {
	return {
		"Access-Control-Allow-Origin": origin,
		"Access-Control-Allow-Methods": "GET, OPTIONS",
		"Access-Control-Allow-Headers": "Content-Type",
	};
}

// HMAC-signed, stateless state: encodes a timestamp, signed with the client
// secret. Verified on callback against signature + freshness.
async function signState(env, payload) {
	const ts = String(payload.t);
	const key = await crypto.subtle.importKey(
		"raw",
		new TextEncoder().encode(env.GITHUB_CLIENT_SECRET),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);
	const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(ts));
	const sigHex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
	return `${ts}.${sigHex}`;
}

async function verifyState(env, state) {
	const [ts, sig] = state.split(".");
	if (!ts || !sig) return false;
	const age = Date.now() - Number(ts);
	if (!Number.isFinite(age) || age < 0 || age > STATE_TTL_MS) return false;
	const key = await crypto.subtle.importKey(
		"raw",
		new TextEncoder().encode(env.GITHUB_CLIENT_SECRET),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["verify"],
	);
	const sigBytes = new Uint8Array(sig.match(/.{2}/g).map((b) => parseInt(b, 16)));
	return crypto.subtle.verify("HMAC", key, sigBytes, new TextEncoder().encode(ts));
}

function oauthResponse(origin, result) {
	const provider = result.provider || "github";
	const success = Boolean(result.token);
	const message = success
		? `authorization:${provider}:success:${JSON.stringify({ token: result.token, provider })}`
		: `authorization:${provider}:error:${JSON.stringify({ provider, error: result.error, error_description: result.error_description })}`;

	const html = `<!doctype html>
<html>
<body>
<script>
(function () {
	var msg = ${JSON.stringify(message)};
	var target = ${JSON.stringify(origin)};
	if (window.opener) {
		window.opener.postMessage(msg, target);
	}
})();
</script>
<p>You can close this window.</p>
</body>
</html>`;

	return new Response(html, {
		headers: { "Content-Type": "text/html; charset=utf-8", ...corsHeaders(origin) },
	});
}
