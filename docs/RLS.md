# Row Level Security (RLS) – Lijiang Trip Companion App

## Overview

All app tables use RLS. Access is controlled via `auth.uid()` (Supabase Auth) and the helper `public.is_admin()` (checks `user_roles.role = 'admin'`).

## Admin Access

- Users with `role = 'admin'` in `user_roles` have full CRUD on all app tables.
- `is_admin()` is used in policies: `using (public.is_admin())` or `with check (public.is_admin())`.

## Public / Authenticated Read

Authenticated users can SELECT from:

- `flights`, `schedule_items`, `schedule_item_images`
- `content_blocks`, `announcements`
- `profile_public_details` – safe public profile card data plus shared trip essentials
- `profiles` – only own row or admin sees all (via `profiles_select_self_or_admin`)
- Social: `posts`, `post_media`, `post_comments`, `post_reactions`, `comments`, `reactions`
- Q&A: `qa_questions`, `qa_replies`, `qa_likes`, `qa_polls`, `qa_poll_options`, `qa_poll_votes`

## Personal Data (Own Row Only)

Non-admin users can SELECT only their own rows from:

- `user_allocations` – `user_allocations_select_self_or_admin`
- `user_submissions` – `user_submissions_select_self_or_admin`

Admins see all rows.

## User-Generated Content

- **Insert:** Authenticated users can INSERT their own posts, comments, reactions, Q&A questions/replies/likes.
- **Update/Delete:** Only the author (or admin) can UPDATE/DELETE their own rows.

## Edge Cases

| Case | Handling |
|------|----------|
| **Missing profiles** | `handle_new_user` trigger creates profile on first auth signup. Allocations/submissions require `profiles.id`; no row until profile exists. |
| **Anonymous access** | Spec: Auth0 only. Some policies still allow `anon` for read (flights, schedule, Q&A). Optional: restrict to `authenticated` only. |
| **page_views** | Only admins can SELECT. All authenticated can INSERT (with `user_id = auth.uid()` or null). Non-admins do not see others’ page_views. |
| **Soft-deleted users** | Not modeled; users without profiles are skipped for allocations/submissions. |

## Q&A “Public on Login”

- Visible to any authenticated user after login.
- Only authenticated users with profiles can create content (`author_id = auth.uid()`).
- Guest submissions use `guest_email`/`guest_name` and anon insert where allowed (landing page).
