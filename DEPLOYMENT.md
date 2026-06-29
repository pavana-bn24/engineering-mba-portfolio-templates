# Deployment Guide

## Build

```bash
npm run build
```

The output is in the `dist/` directory — a fully static site.

## Deploy to Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow prompts (set output directory to `dist`)

Or connect your GitHub repo to [vercel.com](https://vercel.com) for automatic deploys.

## Deploy to Netlify

1. Run: `npm run build`
2. Drag `dist/` folder to [netlify.com](https://netlify.com) deploy zone

Or connect your Git repo and set:
- **Build command:** `npm run build`
- **Publish directory:** `dist`

## Deploy to GitHub Pages

1. Install: `npm i -D gh-pages`
2. Add to `package.json` scripts:
   ```json
   "deploy": "npm run build && npx gh-pages -d dist"
   ```
3. Run: `npm run deploy`

## Deploy to any Static Host

Copy the `dist/` folder to any static file server (nginx, Apache, S3, Firebase Hosting, etc.).

## Environment Variables

None required. This is a fully static frontend.

## Custom Domain

Add a `CNAME` file to `public/CNAME` with your domain, or configure DNS directly on your hosting provider.
