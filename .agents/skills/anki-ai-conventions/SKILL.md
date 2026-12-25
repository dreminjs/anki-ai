---
name: anki-ai-conventions
description: Project-specific coding, UI, architecture, i18n, and workflow conventions for the Anki AI monorepo (apps/web, apps/api, packages/*), distilled from user review feedback. Load when writing, refactoring, or reviewing code in this repo.
---

# Anki AI — Conventions & Review Rules

Follow these rules whenever creating, editing, or refactoring code in this repository.

## 1. React / UI Decomposition (`apps/web`)

- **Small, single-purpose components:** Split distinct visual regions into dedicated files inside the feature folder (`*Header`, `*Footer`, `*TopMeta`, `*List`, `*ListItem`, `*Skeleton`, `*CompletedCard`, `Meta`, `BackButton`).
- **Separate View from logic (MVC style):** Prefer clear MVC boundaries: **Model** (`models/`, `services/`, `queries/`, `store/`), **Controller** (`hooks/`, selectors, handlers, `helpers/`), and **View** (`ui/`, `pages/` — presentation-only JSX + props).
- **CSS Modules only:** Place component styles in `*.module.css` next to the component. Share common auth/form styles via `auth-common.module.css` and shared primitives via `src/shared/ui` (`Grid`, `Input`, `Select`, `RetryBox`). Use `clsx` for conditional class names.
- **Domain ownership:** Reusable domain UI (e.g., `CardPackList`, `CardPackListItem`) lives inside its own module (`modules/<domain>/ui/`), never trapped inside `modules/auth/ui/` or a single page.
- **Shared actions:** Extract repeated buttons/states (`AuthSubmitButton`, `RetryBox`) instead of duplicating markup across forms.
- **Composable slots & props:** Pass icons, flags, headers, and action controls via props (`leftSlot`, `rightSlot`, `icon: ReactNode`, `header: ReactNode`) so visuals can be swapped without modifying base components.
- **No nested interactive elements:** Never nest `<button>` or `<a>` inside another `<button>`. Use a container `<div>` with sibling buttons when a card has both select and open actions.

## 2. SVG Icons & Assets (`apps/web`)

- **No inline `<svg>` in TSX:** Extract every icon into a standalone `.svg` file next to the component (or in `src/shared/ui/icons/`) and render it via `<img src={icon} alt="" width={...} height={...} />`.
- **Real SVG flags, not emoji:** Use SVG flag files (`src/shared/ui/icons/flags/*.svg`) because Windows renders flag emojis as plain two-letter codes (`GB`, `DE`, `ES`, `FR`).
- **Explicit palette colors in SVGs:** Because `currentColor` does not inherit into `<img>`, hardcode exact design-token hex values from `src/index.css` (e.g. `#2e6f5e` primary, `#5c6460` muted variant, `#ffffff` on-primary).

## 3. Hooks, State & Data Fetching (`apps/web`)

- **No monolithic hooks:** Never bundle unrelated queries, `Set` conversions, title resolution, and stats calculations into one big hook. Split into small, focused hooks and selectors (`useSelectedPackIdsSet`, `useIsPackSelected`, `useCardPackTitle`, `useCardPackStats`).
- **Single source of truth:** Keep server entities (`user`, `interests`, `cardPacks`) in **TanStack Query**, never duplicated in Zustand. Keep Zustand stores minimal (draft/UI state only: `pendingEmail`, `resendAvailableAt`, `onboardingDraft`, `selectedPackIds`, `excludedCardIds`, `selectedCardIds`).
- **Safe Zustand `persist` hydration:** Always define a `merge` function in `persist` options that spreads defaults and validates arrays (`Array.isArray(...)`) so older `localStorage` snapshots never produce `undefined`.
- **No `setState` inside `useEffect`:** Never call `setState` in `useEffect` to reset or derive state when props/IDs change. Reset state from event handlers, compute derived values during render (or `useMemo`), or pass `key={entity.id}` to remount the subtree with fresh initial state. Reserve `useEffect` strictly for syncing with external systems (e.g. `window.scrollTo`, subscriptions, timers).
- **Prefetch via `useQuery`:** Prefer `useQuery({ ..., notifyOnChangeProps: [] })` over `useEffect` + `queryClient.prefetchQuery` for background cache warming. Expose `{ enabled = true }` on query hooks when callers need lazy/manual fetching.
- **Page hooks:** Keep page components thin by extracting submit/navigation logic into hooks (`useLogin`, `useRegister`, `useCompleteOnboarding`).

## 4. Data Structures & Async Style

- **O(1) lookups with `Set`:** Use `Set` / `ReadonlySet<string>` (`.has()`) instead of `Array.prototype.includes()` for selected/excluded ID checks, skip-refresh URL sets (`AUTH_SKIP_REFRESH_PATHS`), and lookups. Expose memoized `*Set` selectors directly from store selector files.
- **Parallel promises (`apps/api`):** For independent async/Prisma calls, assign unresolved promises to named variables first, then resolve them together in `Promise.all([...])`.

## 5. Backend, Auth & Shared Packages (`apps/api`, `packages/*`)

- **Shared schemas:** Keep Zod schemas and DTO types in `packages/types` and `packages/contracts`. Rebuild (`npm run build`) after any schema change.
- **Dedicated response mappers (`apps/api`):** Extract reusable entity-to-DTO mapping and `Public*` types into `*.mapper.ts` (e.g., `texts.mapper.ts` with `PublicText` and `toPublicText(...)`) instead of duplicating inline object literals across service methods.
- **Auth for Web + React Native:** Support both `Authorization: Bearer <token>` and `httpOnly` cookies. Return `{ user, accessToken }` from login/confirm-email (`accessToken: null` if email is not confirmed, issuing tokens only after confirmation).
- **Single transactional setup:** Batch onboarding operations (profile + language + interests + `starterPacks`) inside one transactional `POST /user/setup` call rather than N client requests.
- **Dedicated RMQ controllers:** Put `@EventPattern` queue consumers in separate controllers (e.g. `UserQueueController`) without HTTP auth guards (`AccessTokenGuard`).
- **Defensive query builders:** Normalize raw query parameters (`interestIds` comma-separated string or array, `limit` string → integer) inside query builders before passing them to Prisma.
- **Prisma cascades & safe reseeding:** Use `onDelete: Cascade` for strictly owned child tables. In `prisma/seed.ts`, remap dependent records (e.g., `CardPack`) to new keys **before** deleting obsolete seed rows.

## 6. Copy, i18n & Visual Quality (`apps/web`)

- **Languages:** Keep `i18next` resources updated for `ru`, `en`, and `de`. **Russian (`ru`) is priority**, written in a warm, calm, adult «ты» tone.
- **Clean CTAs:** Do not put dynamic counters/digits inside onboarding submit buttons unless explicitly requested.
- **Helpers over inline logic:** Move formatting helpers (e.g. `formatDueCountLabel`, `pluralizeRu`) into `helpers/`.
- **Design & a11y baseline (Matcha & Warm Oat):**
  - Keep brand tokens from `src/index.css` (`#2e6f5e`, `#fbf9f2`, `Fraunces`, `Plus Jakarta Sans`).
  - Maintain WCAG `4.5:1` contrast on small text (`--color-text-muted: #6b726e`, selected subtitles `rgba(255, 255, 255, 0.92)`).
  - Always keep visible `:focus-visible` outlines and `@media (prefers-reduced-motion: reduce)`.
  - Avoid `transform: scale(...)` on hover/active; use color, border, or shadow feedback.

## 7. Local Environment, Git & Communication

- **Git workflow:** Never push directly to `main`. Create dedicated `feature/[task-slug]` or `fix/[bug-slug]` branches and push small, focused changes incrementally so the user can review each branch separately and run AI review over it.
- **Windows networking:** Use `127.0.0.1` instead of `localhost` for Postgres, Vite proxy, and Mailpit to avoid IPv6 `::1` timeouts.
- **Verification:** Check changed apps/packages with `npx tsc --noEmit` (or `npx tsc -p tsconfig.build.json --noEmit` in `apps/api`) and `npm run build` for shared packages. Mention pre-existing unrelated errors explicitly without silently modifying unrelated files.
- **Responses:** Keep replies concise, in Russian, with clickable `file:///` Markdown links for referenced files.
