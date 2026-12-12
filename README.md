# Seadrift Sports Bar & Grill website

Next.js site for Seadrift Sports Bar & Grill, Ormond Beach FL, with an owner
dashboard at `/admin`. Hosted on Railway.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # schedule and login rules
npm run lint
npm run build
```

To try the dashboard locally, start it with a login:

```bash
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='choose-a-password-1' npm run dev
```

Dashboard content is stored in `./.data` locally (git-ignored) and in a
Railway volume in production.

- `docs/owner-guide.md`: how the owner uses the dashboard, and Railway setup
- `docs/operation-seadrift.md`: build checklist
- `docs/sea-drift-archive.md`: what was recovered from the old site

Read `AGENTS.md` before changing code: this Next.js version differs from
older ones.
