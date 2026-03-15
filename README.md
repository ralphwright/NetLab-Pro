# NetLab Pro — Interactive Network Engineering Labs

22 interactive labs + 1 capstone covering VLANs, STP, OSPF, BGP, MPLS, ACLs, firewalls, wireless, and more.

## Deploy to Render.com

### Option A: Blueprint (Recommended)

1. Push this project to a GitHub or GitLab repository
2. Go to [dashboard.render.com](https://dashboard.render.com)
3. Click **New** → **Blueprint**
4. Connect your repo — Render reads `render.yaml` and deploys automatically

### Option B: Manual Static Site

1. Push this project to GitHub/GitLab
2. Go to [dashboard.render.com](https://dashboard.render.com)
3. Click **New** → **Static Site**
4. Connect your repository
5. Set these values:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `build`
6. Click **Create Static Site**

Render will build and deploy. Your site will be live at `https://netlab-pro.onrender.com` (or your custom domain).

## Run Locally

```bash
npm install
npm start
```

Opens at `http://localhost:3000`.

## Build for Production

```bash
npm run build
```

Output goes to the `build/` folder — deployable to any static host.
