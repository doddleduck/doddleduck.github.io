# CMS OAuth proxy (Cloudflare Worker)

Sveltia CMS (`/admin`) authenticates against GitHub through this worker, because
the OAuth token exchange needs a client secret that cannot live in browser JS.

## One-time setup

1. Create a GitHub OAuth App:
   - Settings → Developer settings → OAuth Apps → New OAuth App
   - Application name: anything (e.g. "Pixel theme CMS")
   - Homepage URL: `https://prabeershakya.github.io`
   - Authorization callback URL: `https://<worker-name>.<subdomain>.workers.dev/callback`
   - Save the **Client ID** and generate a **Client secret**.

2. Install Wrangler and log in:
   ```sh
   cd worker
   npm install
   npx wrangler login
   ```

3. Set the secrets (never commit them):
   ```sh
   npx wrangler secret put GITHUB_CLIENT_ID
   npx wrangler secret put GITHUB_CLIENT_SECRET
   ```

4. Deploy:
   ```sh
   npm run deploy
   ```
   Note the deployed URL (e.g. `https://pixel-theme-cms-oauth.<you>.workers.dev`).

5. Put that URL into `public/admin/config.yml`:
   ```yaml
   backend:
     base_url: https://pixel-theme-cms-oauth.<you>.workers.dev
   ```

6. Commit and push. Visit `https://prabeershakya.github.io/admin` and log in with GitHub.

## Notes

- Only users with **write access** to `prabeershakya/prabeershakya.github.io` can authenticate.
- By default Sveltia commits straight to `main`, which triggers the deploy workflow.
- To require review, add `publish_mode: editorial_workflow` under `backend:` in `config.yml`.
- The worker is free on Cloudflare's free tier (100k requests/day).