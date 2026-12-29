# Tracky — Product & Technical Specification

> Status: `ready-for-agent`  
> Language of UI: **100% English**  
> Related Docs: [GLOSSARY.md](../GLOSSARY.md) · [ADR 0001](../docs/adr/0001-separate-idea-and-content-item.md) · [ADR 0002](../docs/adr/0002-cloudflare-native-stack.md)

## Problem Statement

Content creators and social media specialists frequently juggle ideas in disconnected notes apps, tasks in generic to-do lists, drafts in spreadsheets, and media files across scattered folders. Tools like Buffer shine at structured queues and Idea Kanban boards, yet they tie workflows to live social media API connections, paid seats, and analytics dashboards that many solo creators or planners do not need. Creators want a fast, calm, Buffer-inspired planning workspace to capture Ideas, categorize posts across multiple Channels and Content Pillars, manage Tasks, reuse Templates and Hashtag Sets, organize Media Assets, and plan a Content Calendar—all without live posting APIs.

## Solution

**Tracky** is a Cloudflare-native social media content planning web application built with **TanStack Start**, **Bun**, **Drizzle ORM + Cloudflare D1**, **Cloudflare R2**, and **Better Auth**. It presents a crisp, Buffer-inspired workspace in full English using the **Satoshi** typeface, a vibrant **blue-to-cyan gradient accent** (`#1A56F0 → #08AEEA`), `affectUI` design patterns, Light mode default with an optional Dark mode toggle, and zero external social media API integrations.

## User Stories

### Authentication & Workspaces

1. As a new user, I want to register and sign in using Email and Password, so that my planning data is securely isolated to my account.
2. As a first-time visitor, I want to click a "Try Demo Workspace" button, so that I can explore Tracky immediately with realistic sample data ("Tracky Studio") before committing to an account.
3. As a user managing multiple brands or clients, I want to create and switch between multiple Workspaces, so that each brand's Channels, Ideas, Content Items, Tasks, and Media Assets stay separate.
4. As a Workspace owner, I want to configure my Workspace name and timezone, so that scheduled Content Items display accurate local dates and times.

### Channels & Content Pillars

5. As a creator, I want to create virtual Channels (platform, display name, handle, brand color, weekly posting target) without connecting any social media API, so that I can plan across Instagram, TikTok, X, LinkedIn, YouTube, Threads, Bluesky, and Facebook in one place.
6. As a creator, I want to see the count of active/scheduled posts beside each Channel in the sidebar, so that I can quickly spot under-served accounts.
7. As a strategist, I want to create, edit, color-code, and delete Content Pillars (e.g., `Education`, `Behind the Scenes`, `Promotion`, `Engagement`, `Community`), so that I can balance my content mix.

### Home Dashboard

8. As a creator, I want a Home dashboard showing today's due Tasks, overdue Tasks, upcoming Scheduled Content Items, weekly posting progress per Channel, and recently captured Ideas, so that I know what to work on immediately.

### Ideas Board (Kanban & Gallery)

9. As a creator, I want to capture rough Ideas inside customizable Idea Groups (defaulting to `Unassigned`, `To Do`, `In Progress`, `Done`), so that brainstorming stays frictionless and visual.
10. As a creator, I want to add, rename, reorder, and delete Idea Groups (`+ New Group`), so that the Ideas board matches my personal workflow.
11. As a creator, I want to drag and drop Idea cards across and within Idea Groups, so that I can update progress effortlessly.
12. As a creator, I want to toggle between Board view and Gallery view and filter Ideas by Content Pillar, Tag, or conversion state, so that I can review ideas visually or in detail.
13. As a creator, I want to attach optional cover media and rich notes to an Idea, so that visual inspiration stays paired with the concept.
14. As a creator, I want a one-click "Convert to Content" action on an Idea card, so that a validated Idea turns into a linked Content Item while keeping the original Idea on the board with a `Converted` badge and link.

### Content Queue, Production Board & Multi-Channel Repurposing

15. As a social media specialist, I want to manage Content Items across statuses (`Draft`, `Ready`, `Scheduled`, `Posted`) in both a Queue/List view and a Production Kanban view, so that I can track execution from draft to publish.
16. As a social media specialist, I want to assign one or more Channel Targets to a single Content Item, so that I can repurpose one core piece across multiple platforms without duplicating work.
17. As a social media specialist, I want optional per-Channel caption, hook, and hashtag overrides on each Channel Target, so that I can tailor tone and formatting per platform (e.g., concise on X, long-form on LinkedIn).
18. As a creator, I want a one-click "Copy Caption" button and a "Mark as Posted" action on every Content Item / Channel Target, so that manual publishing to social apps takes seconds.
19. As a creator, I want to attach a Content Pillar, Tags, Media Assets, and a checklist of subtask Tasks inside a Content Item editor, so that all production context lives in one drawer/modal.

### Content Calendar

20. As a social media specialist, I want to view Scheduled and Posted Content Items on both a Monthly Calendar and a Weekly Calendar, so that I can inspect cadence and spot gaps.
21. As a social media specialist, I want to drag and drop Content Items onto another day on the Calendar, so that rescheduling takes one gesture.
22. As a social media specialist, I want to filter the Calendar by Channel and Content Pillar, so that I can review a single account's plan or campaign theme.
23. As a creator, I want to click any date cell to quickly create a Content Item pre-filled with that scheduled date/time, so that planning a week is fast.

### To-Do List & Checklists

24. As a creator, I want a standalone To-Do List with title, priority (`Low`, `Medium`, `High`), due date, status (`Open`/`Done`), and optional link to a Content Item, so that production work and standalone admin tasks live together.
25. As a creator, I want to check off Tasks attached to a Content Item from either the To-Do List or inside the Content Item drawer, with state kept in sync.

### Templates & Hashtag Vault

26. As a creator, I want reusable Templates (hook pattern, body structure, CTA prompt, recommended platform/pillar) that I can create, edit, delete, and instantiate directly into a new Idea or Content Item, so that I never start from a blank page.
27. As a creator, I want a Hashtag Vault storing named Hashtag Sets organized by Content Pillar, with one-click copy and insert into any Content Item or Channel Target.

### Media Library (Cloudflare R2)

28. As a creator, I want to upload images and short videos (PNG, JPG, WebP, GIF, MP4 up to 25 MB) into my Workspace's Media Library stored in Cloudflare R2, so that creative assets are centralized and reusable across posts.
29. As a creator, I want to tag, filter, preview, and delete Media Assets, and pick existing Media Assets when editing an Idea or Content Item.

### Visual Experience & Quality

30. As a user, I want a clean Light mode default inspired by Buffer (soft cool-gray shell, crisp white rounded workspace panel, left sidebar with `+ New` primary button, Satoshi font, vibrant blue-to-cyan gradient accent) plus an optional Dark mode toggle.
31. As a user, I want every control, empty state, and error message in clear, natural English, and responsive layouts usable on both desktop and narrow screens.

## Implementation Decisions

- **Framework & Deployment**: TanStack Start (React 19, TypeScript, Vite) deployed to **Cloudflare Workers** (`tracky`).
- **Package Manager & Quality Gate**: **Bun** for installs/scripts; **Ultracite / Biome** (`https://www.ultracite.ai/llms.txt`) for formatting and linting.
- **Database**: **Cloudflare D1** (`tracky-db`) via **Drizzle ORM**. Relational tables cover: `users`, `sessions`, `accounts`, `verifications` (Better Auth), `workspaces`, `channels`, `content_pillars`, `idea_groups`, `ideas`, `content_items`, `channel_targets`, `tasks`, `templates`, `hashtag_sets`, `media_assets`, and join tables for `content_item_media`.
- **Storage**: **Cloudflare R2** (`tracky-media`) served via authenticated Worker API routes validating workspace ownership, file type (`image/png`, `image/jpeg`, `image/webp`, `image/gif`, `video/mp4`), and size limit (`25 MB`).
- **Authentication**: **Better Auth** backed by D1 with Email/Password plus an idempotent "Try Demo Workspace" server flow that provisions/signs into a seeded workspace (`Tracky Studio`: 4 channels, 5 pillars, 4 default idea groups, 8 ideas, 10 content items, 6 tasks, 4 templates, 3 hashtag sets).
- **UI & Design System**: `affectUI` visual language (single-file/self-contained clean components adapted to project tokens) paired with:
  - Font: **Satoshi** (loaded reliably with system sans fallback).
  - Accent tokens: vibrant blue-to-cyan gradient (`#1A56F0 → #08AEEA`) and solid blue focus/interactive states.
  - Theme: Light mode default with persistent Dark mode toggle (`data-theme` / class).
  - Design Reference: **shadcn/ui** (`https://ui.shadcn.com/`) patterns (clean hairline borders, crisp focus rings, restrained neutral surfaces, accessible spacing) used in place of Mobbin.
  - Interactions: accessible drag-and-drop for Ideas Kanban, Production Kanban, and Calendar rescheduling; keyboard-friendly dialogs/drawers; `prefers-reduced-motion` support.
- **MCP Fallback Strategy**: Proceed with public `affectUI` (`llms.txt` / source patterns) and Ultracite docs locally, plus `wrangler` CLI (`tracky`, `tracky-db`, `tracky-media`) and `gh` CLI (`tracky`) for GitHub/Cloudflare setup once authenticated.

## Testing Decisions

- **Good test philosophy**: Verify observable user-facing behavior through the rendered app and persisted database state rather than testing internal helper details.
- **Highest seams to verify**:
  1. TypeScript type-check + Ultracite/Biome lint & format check + production build (`bun run build`).
  2. Server/DB smoke checks against local D1 migrations and seed idempotency.
  3. End-to-end browser verification covering: Demo Workspace entry, creating/moving an Idea across groups, creating a custom Idea Group, converting an Idea to a Content Item (verifying `Converted` badge + link), multi-channel caption override + copy button, drag/reschedule on Content Calendar, toggling a Task linked to a Content Item, instantiating a Template, uploading/previewing a Media Asset, and switching Light/Dark mode.
- **E2E tooling**: Use `agent-browser` (if installable via npm/npx) or the built-in browser subagent against the running local dev server.

## Out of Scope

- Live social media API integrations (OAuth, webhooks, Graph API, X API, etc.).
- Automated/real-time posting or background cron publishing.
- Analytics tracking, engagement metrics, follower counts, or inbox/comments management.
- Multi-user team roles/invitations/billing (single-owner workspaces in V1).
- AI auto-generation APIs (no external LLM billing required for V1; Templates cover structured ideation).

## Further Notes

- **Directory**: `/home/antigravity/tracky`
- **Target GitHub repo**: `tracky`
- **Target Cloudflare resources**: Worker `tracky`, D1 `tracky-db`, R2 `tracky-media`
- **Deployment order**: Build and verify locally first (local D1 + R2 via Wrangler/Miniflare + E2E), then assist the user in authenticating GitHub (`gh`) and Cloudflare (`wrangler`) for live deployment.
