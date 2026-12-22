# Background Level Calibration & Multi-Signal Analytics (`level-calibration-economy`)

## Overview
Реализация спокойной фоновой калибровки ориентировочного уровня CEFR без ложного якоря (`C1 → C2`) и без принуждения к конкретным фичам. На время калибровки (`levelConfidence === 'UNVERIFIED'`) переход `L → L+1` и полоса `0%` полностью скрываются с карточки прогресса, под карточкой на Главной показывается небольшой информационный баннер/тултип о фоновой калибровке (без счётчиков «сделай ещё N шагов»), а в Аналитике добавляется блок калибровки с возможностью сбросить/перезапустить её вручную (`POST /progress/recalibrate`). Оценка строится по тем сигналам, которые реально есть у пользователя: **вокабуляр (`LexemeMeaning.cefrLevel` в SRS)**, **прочитанные тексты/квизы (`Text.level`)** и **письменные ответы (по наличию)**.

## Project Type
**WEB + BACKEND** (`apps/api`, `packages/types`, `packages/contracts`, `packages/ai-service`, `apps/web`)

## Success Criteria
- [ ] **Скрытие `L → L+1` во время калибровки:** пока профиль в статусе `UNVERIFIED`, на `LevelProgressCard` и в `AnalyticsPage` не отображаются ни `C1 → C2`, ни полоса `0%` (на карточке Главной остаются слова, прирост за неделю, серия дней и ссылка `Аналитика >`).
- [ ] **Ненавязчивое уведомление без заданий:** прямо под `LevelProgressCard` на Главной показывается небольшой закрываемый баннер/тултип о том, что уровень калибруется автоматически в фоне и его всегда можно перекалибровать в Аналитике — без счётчиков `2/5` и без призывов делать конкретные упражнения.
- [ ] **Блок калибровки и сброс в Аналитике:** на `AnalyticsPage` есть блок статуса калибровки и кнопка **«Сбросить калибровку»** (`POST /progress/recalibrate`), переводящая профиль обратно в фоновую калибровку (`UNVERIFIED`).
- [ ] **Аналитика по реально используемым фичам:**
  - *Словарь:* успешность повторений и отметки «Уже знаю» по `LexemeMeaning.cefrLevel` (`A1..C2`).
  - *Чтение:* сданные/проваленные квизы по `Text.level` (`A1..C2`).
  - *Письмо (если есть):* пачковый AI-разбор в `packages/ai-service` (если письменных ответов нет — 0 токенов LLM, детерминированный расчёт по словарю и текстам).
  - Динамическое перераспределение весов между активными каналами без блокировки прогресса.
- [ ] **Защита от «уровня от балды» и сохранение очков:** если реальный уровень после калибровки ниже выбранного на онбординге, выставляется реальный `assessedLevel`, а все заработанные в фоне `levelPoints` сохраняются и пересчитываются под порог новой ступени. После подтверждения (`CONFIRMED`) уровень сам вниз не падает, пока пользователь вручную не сбросит калибровку.

## Tech Stack
- **Database:** Prisma (`PostgreSQL`) — `calibrationCompleted`/`calibrationTarget` (внутренний фоновый порог, не выводится в UI как задание) в `UserLanguage` + таблица `LevelAssessment` (`activeChannels`, `bandStats`, `verdictSummary`, `acknowledgedAt`).
- **Shared Contracts & Types:** Zod-схемы в `packages/types` и RMQ-контракт `AI_PATTERNS.EVALUATE_LEVEL_BATCH` в `packages/contracts`.
- **AI Worker:** `packages/ai-service` (`level-eval.prompt.ts` для пачки письменных ответов + среза по словарю/чтению).
- **Backend API:** NestJS (`ProgressService`, `POST /progress/recalibrate`, `POST /progress/assessments/:id/acknowledge`).
- **Web Frontend:** React + TanStack Query + CSS Modules + `i18next` (`ru`, `en`, `de`) в палитре Matcha & Warm Oat.

## File Structure
```text
packages/
  types/src/progress/
    progress.schema.ts
    progress.interface.ts
  contracts/src/
    ai.contract.ts
  ai-service/src/app/
    prompts/level-eval.prompt.ts
    ai-content.service.ts
    app.controller.ts
apps/
  api/
    prisma/schemas/
      user.prisma
      progress.prisma
    src/modules/
      progress/
        progress.constants.ts
        progress-signals.calculator.ts
        progress.service.ts
        progress.controller.ts
        progress-queue.controller.ts
      srs/
        review.service.ts
      texts/
        texts.service.ts
      questions/
        questions.service.ts
  web/src/modules/
    home/
      models/home.interface.ts
      services/home.service.ts
      ui/LevelProgressCard/
        LevelProgressCard.tsx
        LevelProgressCard.module.css
      ui/CalibrationHintBanner/
        CalibrationHintBanner.tsx
        CalibrationHintBanner.module.css
    analytics/
      queries/use-progress-overview.query.ts
      mutations/use-recalibrate-level.mutation.ts
      ui/CalibrationControlCard/
        CalibrationControlCard.tsx
        CalibrationControlCard.module.css
      pages/AnalyticsPage.tsx
      pages/AnalyticsPage.module.css
```

## Task Breakdown

| ID | Task | Agent | Skill | Priority | Dependencies | INPUT → OUTPUT → VERIFY |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **T1** | Расширить Prisma-схему: внутренние поля фоновой калибровки в `UserLanguage` и модель `LevelAssessment` | `database-architect` | `database-design` | P0 | — | **IN:** `user.prisma`, `progress.prisma` → **OUT:** миграция + `prisma generate` → **VERIFY:** `npx prisma validate` в `apps/api` |
| **T2** | Добавить Zod-схемы обзорного прогресса (`isCalibrating`, `activeChannels`, `pendingVerdict`) и RMQ-контракт `EVALUATE_LEVEL_BATCH` | `backend-specialist` | `api-patterns`, `anki-ai-conventions` | P0 | T1 | **IN:** `packages/types`, `packages/contracts` → **OUT:** собранные пакеты → **VERIFY:** `npm run build` в `packages/types` и `packages/contracts` |
| **T3** | Реализовать `progress-signals.calculator.ts`: детерминированный расчёт ориентировочного CEFR по `LexemeMeaning.cefrLevel` (SRS) и `Text.level` (квизы) + динамические веса активных каналов | `backend-specialist` | `clean-code`, `anki-ai-conventions` | P1 | T1, T2 | **IN:** история SRS и текстов → **OUT:** чистый калькулятор `assessedCefr` и весов → **VERIFY:** unit-тесты (только словарь; словарь+тексты; все 3 канала) |
| **T4** | Обновить `packages/ai-service` (`buildLevelEvalPrompt` + RMQ consumer) для пачковой оценки, когда в срезе присутствуют письменные ответы | `backend-specialist` | `nodejs-best-practices` | P1 | T2 | **IN:** пачка ответов + срез словаря/квизов → **OUT:** JSON-вердикт Глима → **VERIFY:** `npx tsc --noEmit` в `packages/ai-service` |
| **T5** | Реализовать фоновое завершение калибровки, сохранение `levelPoints` при снижении уровня, иммунитет после `CONFIRMED`, а также эндпоинты `POST /progress/recalibrate` (сброс калибровки) и `POST /progress/assessments/:id/acknowledge` | `backend-specialist` | `api-patterns` | P1 | T3, T4 | **IN:** практики SRS/квизов/письма и запрос сброса → **OUT:** переключение `isCalibrating` и пересчёт уровня → **VERIFY:** `npx tsc -p tsconfig.build.json --noEmit` в `apps/api` |
| **T6** | Обновить `LevelProgressCard`, добавить `CalibrationHintBanner` под карточкой на Главной и `CalibrationControlCard` (со сбросом калибровки) в `AnalyticsPage` + переводы `ru`/`en`/`de`: скрыть `L → L+1` и `0%` во время калибровки, не выводить никаких счётчиков-требований | `frontend-specialist` | `anki-ai-conventions`, `antislop-design`, `i18n-localization` | P2 | T5 | **IN:** `isCalibrating` и мутация `recalibrate` → **OUT:** чистая карточка без `C1 → C2`, тултип под ней и блок сброса в Аналитике → **VERIFY:** `npx tsc --noEmit` в `apps/web` + контраст WCAG `>= 4.5:1` |
| **T7** | Написать unit-тесты на фоновую калибровку, снижение завышенного уровня без потери очков и ручной сброс калибровки | `test-engineer` | `testing-patterns` | P3 | T3, T5 | **IN:** сценарии `ProgressService` → **OUT:** зелёный тест-сьют → **VERIFY:** запуск unit-тестов в `apps/api` |

## Phase X: Final Verification
- [ ] `npm run build` для `packages/types` и `packages/contracts`
- [ ] `npx tsc -p tsconfig.build.json --noEmit` в `apps/api` и `npx tsc --noEmit` в `apps/web` и `packages/ai-service`
- [ ] `python .agents/skills/database-design/scripts/schema_validator.py .`
- [ ] `python .agents/skills/frontend-design/scripts/ux_audit.py .`
- [ ] `python .agents/skills/i18n-localization/scripts/i18n_checker.py .`
