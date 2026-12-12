# Deploying to Render

One Render "web service" runs the Express server, and the server also hands out the built React app.

1. Push your latest commit to GitHub.
2. Sign up at https://render.com (you can sign in with GitHub).
3. Click **New → Web Service** and pick the `stock-exchange` repository.
4. Fill in:
   - **Language:** Node
   - **Branch:** main
   - **Root Directory:** leave empty
   - **Build Command:**
     `npm ci --prefix server && npm ci --include=dev --prefix client && npm run build --prefix client`
   - **Start Command:** `npm start --prefix server`
   - **Instance Type:** Free
5. Under **Environment Variables**, add `FINNHUB_API_KEY` (and `ALPHA_VANTAGE_API_KEY` for the chart), plus `NODE_VERSION` set to `22` so Render uses the same Node as your Mac. Never commit the keys to git.
6. Click **Deploy Web Service** and wait for "Your service is live".
7. Open the `https://….onrender.com` address Render shows, and check `/api/health` on it too.

A free service goes to sleep after 15 minutes with no visitors, and the next visit takes about a minute to wake it. Open the site a minute before you present.
