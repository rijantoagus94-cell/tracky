# 0001. Separate Idea and Content Item Entities

- **Status**: Accepted
- **Date**: 2026-12-29

## Context

Creators brainstorm freely in customizable Kanban columns (such as `Unassigned`, `To Do`, `In Progress`, `Done`) before committing to a scheduled post. In contrast, production posts need a structured lifecycle (`Draft` → `Ready` → `Scheduled` → `Posted`), calendar dates, media attachments, and multi-channel targeting.

## Decision

Model **Idea** and **Content Item** as two distinct, linked entities:

- **Idea** lives on the freeform Ideas Kanban/Gallery board inside customizable **Idea Groups**.
- **Content Item** lives in the Queue/Production board and Content Calendar, supporting multi-channel targeting via **Channel Targets** with optional per-channel caption overrides.
- A one-click **Convert to Content** action creates a linked Content Item from an Idea.

## Consequences

- Keeps brainstorming low-friction and visually faithful to Buffer's Ideas board.
- Prevents unscheduled/rough ideas from cluttering the Content Calendar or weekly posting target metrics.
- Allows a single Idea to preserve provenance when turned into a multi-channel Content Item.
