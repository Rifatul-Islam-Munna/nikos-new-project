# Nikos Photography

Next.js photography website and CMS with PostgreSQL, Prisma, local/S3/R2 uploads, and SMTP email.

## Environment

Copy `.env.example` to `.env` and fill in the values before starting:

```powershell
Copy-Item .env.example .env
```

On macOS/Linux, use `cp .env.example .env`.

- Set `POSTGRES_PASSWORD`, then put the same password in `DATABASE_URL`. URL-encode special characters in URL passwords. Keep the database name and username in the URL consistent with `POSTGRES_DB` and `POSTGRES_USER`. `DATABASE_DIRECT_URL` is optional; the app, migrations, and seed use it when nonblank, otherwise they use `DATABASE_URL`.
- Generate three separate secrets for `ADMIN_SESSION_SECRET`, `SMTP_ENCRYPTION_KEY`, and `STORAGE_ENCRYPTION_KEY` by running this command once per value:

  ```sh
  node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
  ```

- Set `ADMIN_INITIAL_USERNAME`, `ADMIN_INITIAL_EMAIL`, and a strong `ADMIN_INITIAL_PASSWORD` for the first seed.
- Configure SMTP and dashboard-managed storage credentials in the admin dashboard. Keep the encryption keys stable so stored credentials remain readable.

`.env.example` contains no real secrets and can be committed. `.env` is ignored by Git and Docker.

If an older deployed image reports `DATABASE_DIRECT_URL is not configured`, set `DATABASE_DIRECT_URL` to the same connection string as `DATABASE_URL` and restart it, or deploy the updated code to use `DATABASE_URL` alone. Enter URLs without escaped colons or trailing backslashes.

## Cloudflare R2 through environment variables

Set these four values in your private `.env` to use R2 automatically:

```dotenv
STORAGE_S3_URL=https://YOUR_ACCOUNT_ID.eu.r2.cloudflarestorage.com/gallarista
STORAGE_ACCESS_KEY=YOUR_NEW_ACCESS_KEY_ID
STORAGE_SECRET_KEY=YOUR_NEW_SECRET_ACCESS_KEY
STORAGE_PUBLIC_URL=https://pub-YOUR_PUBLIC_ID.r2.dev
```

Use plain URLs, without escaped colons or trailing backslashes. `STORAGE_S3_URL` includes the bucket name; the app separates it from the API endpoint and preserves the EU jurisdiction. Default and FedRAMP endpoints are supported too. See [Cloudflare R2 authentication](https://developers.cloudflare.com/r2/api/tokens/).

Enable public access for the bucket using an `r2.dev` URL or a custom domain, then set that bucket's public base URL in `STORAGE_PUBLIC_URL`, without `/uploads`. Cloudflare provides `r2.dev` for development; use a custom domain for production. See [R2 public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/).

Uploads go under `uploads/`; gallery URLs and the Next.js image allowlist use `STORAGE_PUBLIC_URL` automatically. Restart the local server or rebuild the Docker web image after changing the public URL. Access keys and secrets are provided only at runtime and never passed as Docker build arguments.

The four environment variables override the dashboard storage provider. The dashboard displays the active R2 destination without returning credentials, and Test Connection checks that destination. Remove all four variables to return to dashboard-managed storage. Partial configuration rejects uploads instead of silently switching to local storage.

For direct browser uploads, apply [docs/r2-cors.example.json](docs/r2-cors.example.json) to the R2 bucket. It allows `https://nikosarvanitidis.com`; add `http://localhost:3000` only during development. Changing the example file does not update the bucket's live policy. See [R2 CORS configuration](https://developers.cloudflare.com/r2/buckets/cors/).

For R2 configured through the dashboard instead, set `R2_IMAGE_UPLOADS_URL` to the public HTTPS URL ending in the exact `/uploads` directory (including any storage prefix). Rebuild the image after changing it.

## Docker Compose

Requires Docker with the Compose plugin, using Linux containers.

After configuring `.env`, start the app:

```sh
docker compose up -d --build
```

Compose starts PostgreSQL, waits for it to become healthy, applies Prisma migrations, then starts the website on [http://localhost:3000](http://localhost:3000).

Docker automatically seeds a fresh database using the three `ADMIN_INITIAL_*` variables before starting the website. Existing CMS data is not automatically reseeded. For an explicit manual seed on a fresh database:

```sh
docker compose --profile tools run --build --rm seed
```

Sign in at [http://localhost:3000/admin/login](http://localhost:3000/admin/login) with the initial credentials. A manual seed updates the matching admin password and some sample content when rerun; use it only for initial setup. Remove `ADMIN_INITIAL_PASSWORD` from `.env` afterward.

PostgreSQL data and local uploads use named volumes and survive container replacement. Back up both volumes. `docker compose down` keeps them; `docker compose down -v` deletes them. Existing uploaded files in the image populate a new uploads volume only on its first use.

For a public deployment, serve the app at `https://nikosarvanitidis.com/` through an HTTPS reverse proxy. Admin cookies require HTTPS in production. Set the same public site URL in the admin SEO settings.

Visitor and admin chat explicitly trust the public HTTPS origin even when the proxy forwards requests to an internal HTTP address. Server Actions also allow `nikosarvanitidis.com` for contact and admin forms behind the proxy. Other origins still require the existing same-origin checks. Forward the public host and protocol through `X-Forwarded-Host` and `X-Forwarded-Proto`. Rebuild and redeploy the web image after changing these code allowlists.

## Dockerfile with an existing database

Set `DATABASE_URL` to a PostgreSQL host reachable from containers (`localhost` points to the container itself). Set `DATABASE_DIRECT_URL` only when a different direct connection is needed. On Docker Desktop, use `host.docker.internal` for a database on your computer. Pass secrets only at runtime. The default container startup applies migrations and initializes a fresh CMS database before launching the server.

```sh
docker build -t nikos-photography .
docker run -d --name nikos-photography --restart unless-stopped --env-file .env -p 3000:3000 -v nikos_uploads:/app/public/uploads nikos-photography
```

For environment-managed R2, include `--build-arg STORAGE_PUBLIC_URL=https://images.example.com` in the web image build command, matching `.env`. Compose supplies this automatically. For dashboard-managed R2, use `--build-arg R2_IMAGE_UPLOADS_URL=https://images.example.com/uploads` instead.

The production image runs as a non-root user and includes the standalone Next.js server, static assets, public files, and database tooling. The `tooling` build target remains available for database-only tasks. Startup uses [Prisma production migrations](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production), then seeds only when the admin, page, and site settings tables are all empty.

If deployment logs report `P2021` or missing `public.SiteSetting` / `public.Page` tables, the app database has not been migrated. Redeploy the updated Dockerfile, which runs migrations before the server. For an older image, run migrations using the tooling target:

```sh
docker build --target tooling -t nikos-photography-tools .
docker run --rm --env-file .env nikos-photography-tools
# Fresh database only:
docker run --rm --env-file .env nikos-photography-tools npm run db:seed
```

## Local development

Requires Node.js 22.12+ and PostgreSQL. Configure `.env` with database URLs reachable from your computer (usually `localhost` rather than the Compose service name `db`).

```sh
npm ci
npm run db:generate
npm run db:migrate
# Fresh database only:
npm run db:seed
npm run dev
```

For a local production build, run `npm run build`, then `npm start`. Docker enables standalone output automatically; local builds retain the normal Next.js start command.
