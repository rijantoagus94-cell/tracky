# Tracky Glossary

Shared domain vocabulary for **Tracky**, a social media content planning and workflow workspace (no live social media API integrations).

## Core Concepts

### Workspace

A top-level container owned by a User representing a brand, creator persona, or client account. Every Channel, Content Pillar, Idea, Content Item, Task, Template, Hashtag Set, and Media Asset belongs to exactly one Workspace.

### Channel

A virtual representation of a social media account inside a Workspace (for example: Instagram `@studio.tracky`, LinkedIn `Tracky Studio`, X `@trackyapp`). Channels store planning metadata only—platform, display name, handle, brand color, and weekly posting target. They never connect to external social media APIs.

### Content Pillar

A user-defined content category with a label and accent color used to balance content strategy across a Workspace (for example: `Education`, `Behind the Scenes`, `Promotion`, `Engagement`, `Community`).

### Idea

An early-stage content concept captured on the **Ideas** board before it enters production. Ideas live inside customizable **Idea Groups** (columns), support optional cover media, notes, Content Pillars, and Tags, and can be promoted to a **Content Item**.

### Idea Group

A customizable column on the Ideas Kanban board (default groups: `Unassigned`, `To Do`, `In Progress`, `Done`). Users can create, rename, reorder, and delete Idea Groups per Workspace.

### Content Item

A concrete social media post moving through the production pipeline (`Draft` → `Ready` → `Scheduled` → `Posted`). A Content Item holds a core title, master caption, optional scheduled date/time, Content Pillar, attached Media Assets, optional source **Idea**, checklist **Tasks**, and one or more **Channel Targets**.

### Channel Target

The join between a **Content Item** and a **Channel**. It enables multi-channel repurposing from a single Content Item and stores optional per-channel caption, hook, hashtag, and status overrides.

### Task

An actionable piece of work on the **To-Do List** with title, priority, due date, and completion state. A Task may stand alone in the Workspace or attach as a subtask checklist item to a specific **Content Item**.

### Template

A reusable content blueprint (hook pattern, body structure, CTA prompt, recommended platform/pillar) that creators can instantiate directly into a new **Idea** or **Content Item**.

### Hashtag Set

A named, reusable group of hashtags organized by topic or Content Pillar that can be inserted into a **Content Item** or **Channel Target** with one click.

### Media Asset

An uploaded image or video stored in Cloudflare R2 and tracked in the Workspace's **Media Library**, reusable across Ideas and Content Items.

## Status Lifecycles

- **Content Item Status**: `Draft` → `Ready` → `Scheduled` → `Posted` (manual status transitions; no automated publishing).
- **Task Status**: `Open` ↔ `Done`.
- **Idea Conversion State**: `Active` → `Converted` (retains link to the generated Content Item).
