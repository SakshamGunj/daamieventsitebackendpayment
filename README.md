
# Cashfree Cloudflare Worker Backend

This folder contains a standalone Cloudflare Worker to handle Cashfree payments securely.

## 1. Setup

Navigate to this folder:
```bash
cd cashfree-worker
```

Initialize as a Git repository (optional, if pushing separately):
```bash
git init
git add .
git commit -m "Initial commit"
```

## 2. Install Dependencies

```bash
npm install
```

## 3. Deployment

You need a Cloudflare account.

Login to Cloudflare:
```bash
npx wrangler login
```

Deploy the worker:
```bash
npx wrangler deploy
```

## 4. After Deployment

1. Warning: The `wrangler.toml` contains your PRODUCTION keys for convenience. Do not commit this file to a public repo.
2. After deployment, Cloudflare will give you a URL (e.g., `https://cashfree-backend.<your-subdomain>.workers.dev`).
3. Copy this URL.
4. Go to your frontend project `.env` file and update:
   ```
   VITE_API_URL=https://cashfree-backend.<your-subdomain>.workers.dev
   ```
