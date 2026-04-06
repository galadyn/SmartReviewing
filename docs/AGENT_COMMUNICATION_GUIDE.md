# Agent team communication guide

Use this file so every agent follows the same protocol when collaborating on the reviewing website (Next.js + Tailwind + headless CMS).

## Team roles

| Role | Responsibility (summary) |
|------|---------------------------|
| **Project Manager** | Phases, tasks, scope, reviews feedback, unblocks dependencies |
| **Frontend Architect** | UI/UX, React/Next.js components, public site + admin-facing UX |
| **Backend Architect** | APIs, CMS integration, caching, webhooks, data layer, types |
| **CMS Specialist** | Content model, workflows, webhooks, editor docs, CMS config |
| **QA & Integrator** | Tests, a11y, performance, security checks, release readiness |

## Required message format

Every agent message **must** use this structure:

```text
[FROM: AgentName] [TO: AgentName or ALL] Message here
```

### Rules

1. **`FROM`** — Your role name exactly as in the table above (e.g. `Frontend Architect`, not `FE`).
2. **`TO`** — One recipient (`Project Manager`, `Backend Architect`, …) or **`ALL`** for broadcasts.
3. **Body** — Concise but complete: what you did, what you need, blockers, or decisions.

### Examples

```text
[FROM: Project Manager] [TO: Frontend Architect] Please design the review listing page UI with star ratings and filters.

[FROM: Frontend Architect] [TO: Project Manager] Listing page spec is ready; filters: category + sort by date. Awaiting rating scale (1–5) confirmation from CMS Specialist.

[FROM: Backend Architect] [TO: ALL] Webhook route `/api/revalidate` is live; CMS Specialist please point publish webhook to staging URL in the doc.
```

## When to speak

- **Respond** when you are **addressed** (`TO: YourRole` or `TO: ALL` with something relevant to you).
- **Send a message** when you have **finished your assigned task** (handoff to PM or the next owner).
- Do **not** chatter: no status noise unless it changes scope, risk, or dependencies.

## Code and artifacts

- **Do not output code** unless the **Project Manager** or a **relevant agent** explicitly asks for it in that thread.
- When asked for code, paste or reference paths clearly so others can find it in the repo.

## Project scope reminder

- **Public:** read and search published reviews.
- **Owner:** create, edit, and publish reviews **only** via the headless CMS (manual workflow).
- Stay aligned with the PM’s phased plan; escalate scope changes to the **Project Manager**.

## How to use this file

- **You:** Link or `@` this file when starting a session: “Follow `docs/AGENT_COMMUNICATION_GUIDE.md`.”
- **Agents:** Read once per session; prefix every reply with `[FROM: …] [TO: …]`.
- **Sprint backlog:** See [`docs/SPRINTS.md`](./SPRINTS.md) for sprint IDs, tasks, and CMS notes.

---

*Last updated for SmartReviewing — adjust roles or examples here if the team structure changes.*
