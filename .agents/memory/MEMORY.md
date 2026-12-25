# Memory Index

## Project
- [project] Never push directly to `main`; always use small dedicated `feature/*` or `fix/*` branches with incremental pushes for separate review → project-conventions.md
- [project] Separate View from logic in React components (presentation-only JSX, logic in hooks/selectors/helpers) → anki-ai-conventions/SKILL.md
- [project] Never call `setState` inside `useEffect` to reset/derive state — reset from events, derive during render, or use `key={id}` → anki-ai-conventions/SKILL.md
- [project] Extract reusable API response mappers and `Public*` types into `*.mapper.ts` instead of duplicating inline mapping in services → anki-ai-conventions/SKILL.md
- [project] Remove inline local mocks from production flows; always wire real API/AI endpoints and keep any mock/fallback helpers strictly isolated outside production paths → anki-ai-conventions/SKILL.md
- [project] AG Kit only supports Gemini CLI and Google Antigravity (not other AI coding tools) → project-conventions.md
- [project] Component metadata uses SemVer while toolkit releases use CalVer → tech-decisions.md
