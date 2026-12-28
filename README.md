# Mim Akunting

A manual accounting web app for learning double-entry bookkeeping. Record journal entries with debits and credits, read financial reports that stay balanced, and follow a beginner roadmap from the accounting equation to financial statements.

If this project helps you learn accounting, give the repo a star on [GitHub](https://github.com/ilyasmukhlisin/mim-akunting).

## Features

- **Double-entry journal** — create, edit, and delete journal entries with account rows, debit and credit values, reference number, and description. A live check shows the difference and blocks unbalanced entries.
- **Odoo-style chart of accounts** — 20 account types grouped into assets, liabilities, equity, income, and expenses. Every new user gets 18 standard accounts.
- **Financial reports** — balance sheet, profit and loss, trial balance, and general ledger with opening and running balances. Reports are built from the same journals, and the balance sheet includes current earnings automatically.
- **Dashboard** — cash and bank balance, monthly net profit, total assets, and recent entries.
- **Education mode** — optional practice question field on each journal, enabled from Settings.
- **Beginner roadmap** — 5 stages and 14 lessons inside the app, with explanations, example journals, practice prompts, and per-user progress.
- **Onboarding tutorial** — a 5-step dialog on first registration that can be skipped or closed. Completion is stored per user.
- **Landing page** — public page at `/` with a journal preview, roadmap preview, and a credits footer.
- **Local UI stack** — shadcn/ui components and Lucide icons installed locally, with no CDN.

## Learning roadmap

| Stage | Lessons |
| --- | --- |
| 1. Dasar-dasar akuntansi | Persamaan dasar akuntansi, Akun dan tipe akun, Aturan debit dan kredit |
| 2. Jurnal dan buku besar | Jurnal umum, Buku besar, Neraca saldo |
| 3. Transaksi usaha sehari-hari | Penjualan tunai dan HPP, Penjualan kredit dan piutang, Beban operasional |
| 4. Penyesuaian akhir periode | Penyusutan aset tetap, Beban dibayar di muka |
| 5. Laporan keuangan | Laba rugi, Neraca, Latihan akhir |

Lesson content lives in `frontend/src/data/roadmap.ts`. Valid lesson slugs for the progress API are listed in `app/Support/Lessons.php`.

## Tech stack

- **Backend:** PHP 8.3+, Laravel 13, Laravel Sanctum, SQLite by default (any Laravel-supported database works)
- **Frontend:** React 19, Vite 8, TypeScript, Tailwind CSS v4, shadcn/ui, lucide-react, React Router
- **Tests:** PHPUnit

## Getting started

Requirements: PHP 8.3+, Composer, Node.js 20.19+ and npm.

```bash
git clone https://github.com/ilyasmukhlisin/mim-akunting.git
cd mim-akunting

composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate

cd frontend
npm install
npm run build
cd ..

php artisan serve --host=127.0.0.1 --port=8000
```

Open <http://127.0.0.1:8000> and create an account at `/register`. The 18 standard accounts are created automatically, and the onboarding tutorial opens on first sign-in.

### Frontend development

Run Laravel and the Vite dev server in two terminals:

```bash
php artisan serve --host=127.0.0.1 --port=8000
```

```bash
cd frontend && npm run dev
```

Vite serves the app at <http://127.0.0.1:5173> and proxies `/api` to port 8000.

The production build (`cd frontend && npm run build`) runs TypeScript checks, writes assets to `public/assets-spa/`, and moves the entry HTML to `public/spa.html`. Laravel serves that file from the root catch-all route, while `/api/*` and `/up` stay on their own routes.

### Configuration notes

- The default database is `database/database.sqlite`. Change `DB_CONNECTION` in `.env` to use another database.
- API auth uses Sanctum bearer tokens. The SPA stores the token in `localStorage` under `mim-akunting-token`.
- `.env.example` sets `APP_NAME` to `Mim Akunting`.

## API overview

Send `Accept: application/json` on every request. All routes except register and login require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/register` | Create a user, seed the default chart of accounts, return a token |
| `POST` | `/api/login` | Sign in and return a token |
| `POST` | `/api/logout` | Revoke the current token |
| `GET` | `/api/user` | Current user, including `education_mode` and `onboarding_completed` |
| `GET` | `/api/settings` | Get user settings |
| `PUT` | `/api/settings` | Update `education_mode` and/or `onboarding_completed` |
| `GET` | `/api/meta` | Account types with labels, categories, and normal sides |
| `GET` | `/api/dashboard` | Dashboard summary |
| `GET` | `/api/accounts` | List accounts with debit and credit totals |
| `POST` | `/api/accounts` | Create an account |
| `PUT` | `/api/accounts/{account}` | Update an account |
| `DELETE` | `/api/accounts/{account}` | Delete an unused account |
| `GET` | `/api/journal-entries` | List journal entries with their lines, newest first |
| `POST` | `/api/journal-entries` | Create a balanced journal entry |
| `GET` | `/api/journal-entries/{entry}` | Get one journal entry with lines |
| `PUT` | `/api/journal-entries/{entry}` | Update a journal entry |
| `DELETE` | `/api/journal-entries/{entry}` | Delete a journal entry |
| `GET` | `/api/reports/trial-balance` | Trial balance (supports `from` and `to`) |
| `GET` | `/api/reports/balance-sheet` | Balance sheet as of `as_of` (defaults to today) |
| `GET` | `/api/reports/profit-loss` | Profit and loss for `from` to `to` |
| `GET` | `/api/reports/general-ledger` | General ledger for `account_id` (supports `from` and `to`) |
| `GET` | `/api/lessons/progress` | Completed lesson slugs for the current user |
| `PUT` | `/api/lessons/{slug}` | Mark a lesson completed or not with `{ "completed": true }` |

Unbalanced journal entries return `422` with validation errors. Unknown lesson slugs return `404`.

## Project structure

```text
app/
  Http/Controllers/Api/   Auth, settings, accounts, journal entries, reports, lesson progress
  Models/                 User, Account, JournalEntry, JournalLine, LessonProgress
  Support/                AccountTypes (Odoo-style types and default chart), Lessons (valid slugs)
database/migrations/      Accounts, journals, lines, lesson progress, user flags
frontend/
  src/data/roadmap.ts     Roadmap stages and lessons
  src/pages/              Landing, auth, dashboard, accounts, journals, reports, roadmap, lesson, settings
  src/components/         AppShell, SiteFooter, OnboardingTutorial, shadcn/ui components
  src/lib/                API client, hooks, formatters, site links, types
routes/
  api.php                 JSON API routes
  web.php                 Root catch-all that serves the SPA
```

## Tests

```bash
php artisan test
```

## Contributing

Contributions are welcome, but every change must be reviewed by the repository owner before it reaches `main`. The branch is protected: pull requests need an approving review from the code owner, new pushes dismiss old approvals, and merges use squash merge only.

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the full steps, conventions, and checks to run before opening a pull request.

## Credits

Built by Ilyas Mukhlisin.

- GitHub: [ilyasmukhlisin/mim-akunting](https://github.com/ilyasmukhlisin/mim-akunting) — star the repo if you find it useful
- Instagram: [@ilyas.mukhlisin](https://www.instagram.com/ilyas.mukhlisin)
- LinkedIn: [ilyasmukhlisin](https://www.linkedin.com/in/ilyasmukhlisin)
- TikTok: [@ilyasmukhlisin](https://www.tiktok.com/@ilyasmukhlisin)
- YouTube: [@ilyasmukhlisin](https://www.youtube.com/@ilyasmukhlisin)

## License

MIT
