# 🎱 Multiplayer BINGO

A real-time multiplayer Bingo game built with Next.js + Vercel KV.

## 🚀 Deploy to Vercel (Step-by-Step)

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "init bingo game"
git remote add origin https://github.com/YOUR_USERNAME/bingo-game.git
git push -u origin main
```

### 2. Create Vercel Project
- Go to [vercel.com](https://vercel.com) → New Project → Import your repo
- Framework: Next.js (auto-detected)
- Click **Deploy**

### 3. Add Vercel KV Storage (REQUIRED for multiplayer)
- In your Vercel project dashboard → **Storage** tab
- Click **Create Database** → choose **KV**
- Name it anything (e.g. `bingo-kv`) → Create
- Click **Connect to Project** → select your bingo project
- Vercel will **auto-inject** the env variables — no manual copy needed!
- Trigger a **Redeploy** from the Deployments tab

### 4. Done! 🎉
Your game is live. Share the URL with friends.

---

## 🎮 How to Play

1. **Create Game** – Enter your name, pick max players, get a game code
2. **Share the code** with friends (tap the code to copy)
3. Friends click **Join Game** and enter the code
4. Host clicks **Start & Call First Number**
5. All players tap called numbers to mark them on their board
6. First player to complete **5 lines** (horizontal, vertical, or diagonal) wins!

## 🛠 Local Dev

```bash
npm install
npm run dev
```
> Note: Without Vercel KV, the game uses in-memory storage (state resets on restart, no real multiplayer locally). For local multiplayer testing, add a `.env.local` with your KV credentials.
