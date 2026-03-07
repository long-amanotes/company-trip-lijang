# Public Landing Page UI Architecture

## Overview

The public landing page (`src/pages/public-home.tsx`) serves as the entry point before authentication for the Amanotes Lijiang Trip 2026 Companion App. It uses a cinematic hero layout with a background destination slideshow managed by admins.

## Visual Structure

The page uses a **three-column floating panel layout** on desktop:

- **Left Panel (col-span-3)**: Public Q&A preview widget
- **Center Panel (col-span-6)**: Countdown timer and Google sign-in button  
- **Right Panel (col-span-3)**: Important admin notices

All panels float above the same animated hero background using glassmorphism styling (`glass-dark` class).

## Responsive Behavior

### Desktop (lg+)
```
[Q&A] [Countdown + Sign-in] [Announcements]
```

### Tablet (md)
```
[Countdown + Sign-in]
[Q&A] [Announcements]
```

### Mobile (default)
```
[Countdown + Sign-in]
[Q&A]
[Announcements]
```

**Critical Design Decision**: Q&A and Announcements panels must **never be hidden** on any screen size. Users on mobile devices need access to both information sources.

## Hero Background System

The hero background is **not static**. Images are managed by admins through the `landing_media` table.

### Database Table
- `landing_media` table stores admin-uploaded images
- Fields: `type`, `image_url`, `storage_path`, `sort_order`, `is_active`
- Images stored in Supabase Storage bucket: `landing-media`

### Frontend Behavior
1. Fetch active images where `type = 'hero_background'` and `is_active = true`
2. Sort by `sort_order`
3. Run slideshow with crossfade transitions (8s interval)
4. Apply slow zoom animation (`hero-bg-animate` class)
5. Fallback to default image if no database records exist

## Public Q&A Widget

### Data Rules
- Filter: `is_public = true`
- Order: `is_pinned desc`, then `created_at desc`
- Limit: 6 questions

### Answer Preview Logic
Each card shows **one answer snippet**:
1. Prefer latest **admin reply**
2. Otherwise latest **public reply**
3. Hide answer preview block if no replies exist

### Card Content
- Question text (line-clamp-2)
- Author or "Anonymous" label
- Timestamp (relative: "2h ago")
- Answer preview (line-clamp-3)
- Like count
- Reply count

### Anonymous Submission
- Users can submit questions **without login**
- Form fields: textarea (rows=3), anonymous toggle, submit button
- Backend: `author_id = null`, `guest_name = 'Anonymous'`, `is_public = true`
- RLS policy allows public insert for guest-safe fields only (cannot set `is_pinned`)

## Announcements Widget

### Data Rules
- Filter: `is_public = true`, `is_pinned = true`
- Expiration: `expires_at is null OR expires_at > now()`
- Order: **Critical > Warning > Info**, then `published_at desc`

### Severity Mapping
- `critical` → Urgent (red)
- `warning` → Important (amber)
- `info` → Info (blue)

### Card Content
- Icon (based on severity)
- Title
- Description (line-clamp-2)
- Priority badge

**Important**: No "View Dashboard" or "View all notices" link on the public landing page. Users access full content after login.

## Countdown Timer

- Updates every 1 second via `setInterval`
- Displays: Days, Hours, Minutes in glass cards
- Conditional rendering: if `current_time >= 2026-04-14T00:00:00+07:00`, show "The trip has started / Welcome to Lijiang"
- Proper cleanup on unmount to prevent memory leaks

## Authentication

- Single method: **Google OAuth via Auth0**
- Button: white background, Google logo SVG, prominent shadow
- Hover: scale(1.03) + glow effect
- Uses existing `useLogin` hook from refine auth provider

## Design System

### Typography
- Trip label: `tracking-[0.3em] uppercase text-sm font-black text-primary`
- Main title: `font-display text-6xl md:text-8xl` (EB Garamond)
- Subtitle: `font-ui text-lg text-slate-200/90`

### Colors
- Background: `#101922` (dark)
- Primary: `#137fec` (cyan/blue)
- Glass panels: `rgba(16, 25, 34, 0.65)` with `backdrop-filter: blur(16px)`

### Animations
- Hero background: 40s zoom (scale 1→1.1) infinite alternate
- Image transitions: 1s opacity crossfade
- Button hover: scale and shadow effects

## Components

### Created Components
- `src/components/landing/countdown-timer.tsx`
- `src/components/landing/public-qna-widget.tsx`
- `src/components/landing/announcements-widget.tsx`

### Styling
- Custom scrollbar for Q&A widget (`custom-scrollbar` class)
- Glassmorphism panel styling (`glass-dark` class)
- Slow zoom animation (`hero-bg-animate` class)

## Future Architecture Preservation

**Critical**: This architecture must be preserved in future changes:
- Do not revert to simple card-based layout
- Do not replace slideshow with static hero image
- Do not hide Q&A or announcements on mobile
- Maintain glassmorphism aesthetic
- Keep admin-managed background system

Any future landing page modifications should build upon this cinematic hero foundation, not replace it.
