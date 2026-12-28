# Contributing to Mim Akunting

Thanks for your interest in improving Mim Akunting. Contributions are welcome, but every change must be reviewed by the repository owner before it lands on `main`.

## How changes land

- `main` is protected. Do not push directly to `main`.
- Open a pull request from a branch or from your fork.
- Every pull request needs at least one approving review from the code owner (`@ilyasmukhlisin`).
- New pushes dismiss old approvals, so the owner reviews the latest changes before merging.
- Merging uses squash merge only, so `main` keeps a linear history.
- The owner may ask for changes, close a pull request, or adjust a contribution before merging.

## Steps

1. Open an issue first for bugs, ideas, or larger changes.
2. Fork the repository (or create a branch if you are a collaborator).
3. Create a focused branch from `main`, for example `feat/lesson-hint` or `fix/report-total`.
4. Make the smallest change that solves the issue.
5. Run the checks:

   ```bash
   php artisan test
   cd frontend && npm run build
   ```

6. Commit with a conventional commit message, for example `feat(learning): add second hint`.
7. Push the branch to your fork and open a pull request. Describe what changed, why, and the checks you ran. Add `Closes #<issue>` when it closes an issue.
8. Wait for the owner's review. The owner merges the pull request with squash merge.

## Project conventions

- User-facing copy, validation messages, and toast text are in Indonesian.
- Code, branch names, commit messages, and technical docs are in English.
- Keep changes focused on one issue.
- Never commit `.env`, secrets, `database/*.sqlite*`, `public/spa.html`, `public/assets-spa`, or `node_modules`.

## Reporting bugs

Open an issue with steps to reproduce, what you expected, and what happened instead. Screenshots help for UI problems.
