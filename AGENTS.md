# Agent memory and project context

This file helps AI agents (including Serena) understand project conventions and where to find or extend key functionality.

## Internationalization (i18n)

- **Libraries**: `i18next`, `react-i18next`, `i18next-browser-languagedetector`. No HTTP backend; all translation JSON is bundled.
- **Languages**: Vietnamese (`vi`) and English (`en`) only. Do not use `vn`.
- **Bootstrap**: `src/i18n/index.ts` — initializes i18n, detector (localStorage → navigator → htmlTag), fallback `vi`, default namespace `common`.
- **Translation files**: `src/locales/{en,vi}/*.json`. One file per namespace (e.g. `common`, `navigation`, `auth`, `dashboard`, `flights`, `schedule`, `profile`, `qna`, `info`, `announcements`, `admin`, `forms`, `validation`, `errors`).
- **Key style**: Hierarchical, e.g. `page.section.element` or `section.element`: `common.actions.save`, `flights.admin.editFlight`, `errors.postNotFound`.
- **Usage**: `useTranslation("namespace")` and `t("key")` or `t("namespace:key")`; `<Trans>` for rich text. Non-React code can use `i18n.t("namespace:key")`.
- **Language switcher**: `src/components/common/language-switcher.tsx`. Placed in app header and admin top bar. Switches language without reload; preference stored in `localStorage` under `i18nextLng`.
- **Document lang**: `src/components/common/document-lang-sync.tsx` syncs `document.documentElement.lang` with the active language.
- **Formatting**: `src/lib/format.ts` — `formatDate()`, `formatNumber()`, `formatTemperature()` use the current i18n language for locale.
- **Adding keys**: Add the same key to both `src/locales/en/<ns>.json` and `src/locales/vi/<ns>.json`. Use the key in components via `t("key")` or `t("ns:key")`.
- **Adding a namespace**: Create `en/<name>.json` and `vi/<name>.json`, import and register them in `src/i18n/index.ts` under `resources` and in the `ns` array.

See `docs/i18n.md` for full i18n documentation.

## Learned User Preferences

- When the user asks to finish or wrap up a task, prefer to commit and push (including Supabase migrations and functions when relevant).

## Learned Workspace Facts

- Run Supabase migrations in timestamp order; do not run single migration files in the SQL editor when the DB may be missing dependencies (e.g. `teams`, `announcement_mentions`). Use `pnpm db:reset` or `pnpm db:push`; for local, start Docker first.
- Do not commit `.cursor/hooks/` or other Cursor local state; keep them in `.gitignore`.
