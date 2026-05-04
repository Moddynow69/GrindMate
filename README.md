# GrindMate 🔥

> **Track · Grind · Conquer** — Shared DSA & CS prep tracker for Lovey & Tushar  
> Built with **Next.js 14** (App Router) + **Firebase Firestore** (real-time sync)

---

## Features

- 📋 **Tasks** — Daily & long-term tasks assigned to Lovey, Tushar, or both
- ⚡ **DSA** — 113 problems across 13 topics (NeetCode 150 / Striver A2Z)
- 💻 **CS Fundamentals** — 48 topics: OS, Networks, DBMS, OOP, System Design
- 🔥 **Real-time Firestore sync** — both of you see updates instantly, no refresh
- 🌸 / ⚡ **Individual progress** — separate checkboxes per person
- 🟢 **Sync indicator** — live dot shows save status in the header
- ⚡ **Optimistic updates** — UI responds instantly, Firestore confirms in background

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com) → **Add Project**
2. Inside the project → **Add App** → choose **Web** (`</>`)
3. Copy the `firebaseConfig` object shown — you'll need it next

### 3. Enable Firestore

In Firebase Console → **Build → Firestore Database** → **Create database**  
Choose **Production mode** → pick a region close to you → **Done**

### 4. Set Firestore security rules

In **Firestore → Rules** tab, paste the contents of `firestore.rules` and **Publish**.

### 5. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in your Firebase credentials:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 6. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## Firestore Data Schema

```
Collection: grindmate
│
├── Document: progress
│   └── { [itemId]: { l: boolean, t: boolean }, … }
│       e.g. { "a01": { l: true, t: false }, "dp08": { l: true, t: true } }
│
└── Document: tasks
    └── { items: Task[] }
        Task: { id, title, type: "daily"|"longterm", assign: "both"|"lovey"|"tushar", createdAt }
```

---

## Project Structure

```
grindmate/
├── app/
│   ├── globals.css          # All styles (CSS variables + component styles)
│   ├── layout.js            # Root layout (fonts, metadata)
│   └── page.js              # Entry page → renders <GrindMate />
├── components/
│   ├── GrindMate.jsx        # App shell: state, Firestore subscriptions, tabs
│   ├── DSAView.jsx          # DSA problems tab
│   ├── CSView.jsx           # CS Fundamentals tab
│   ├── TasksView.jsx        # Tasks tab
│   └── shared.jsx           # Checkbox, DiffBadge, OverviewCard, calcStats
├── data/
│   ├── dsa.js               # All 113 DSA problems
│   └── cs.js                # All 48 CS topics
├── lib/
│   ├── firebase.js          # Firebase app init
│   └── firestore.js         # Firestore helpers (subscribe, toggle, save)
├── firestore.rules          # Security rules — paste into Firebase Console
├── .env.local.example       # Template for Firebase env vars
└── README.md
```

---

## Deployment (Vercel — recommended)

```bash
npm install -g vercel
vercel
```

Add your `NEXT_PUBLIC_FIREBASE_*` environment variables in the Vercel dashboard  
(**Project → Settings → Environment Variables**) and redeploy.

---

## Customising Problems

Edit `data/dsa.js` or `data/cs.js` — each problem/topic needs a **unique `id`** string.  
Progress is keyed by `id`, so changing an existing `id` will reset its checkmarks.
