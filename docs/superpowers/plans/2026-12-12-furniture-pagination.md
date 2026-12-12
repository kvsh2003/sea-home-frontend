# Furniture Pagination Normalization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ensure the furniture service always returns pagination metadata so the furniture listing does not crash on supported API response shapes.

**Architecture:** Normalize `getAllFurniture` at the service boundary. Preserve server pagination when present; otherwise derive current page and page size from the request and total count from the returned list. Verify this contract with focused Jest tests.

**Tech Stack:** React, TypeScript, Axios, Jest, Create React App.

**Spec:** `docs/superpowers/specs/2026-12-12-furniture-pagination-design.md`

## Global Constraints

- Every `getAllFurniture` result includes pagination metadata.
- Preserve server-provided pagination metadata.
- Missing pagination uses requested `page`/`limit`, defaulting to `1`/`12`; derive `total` from the returned list.
- Do not change backend behavior or listing UI.

## Review Focus

- Server-provided pagination can be accidentally overwritten — test that supplied pagination values are preserved.
- An array response has no page metadata — test that request defaults/page values and its list length are used.
- An object response with `furniture` but no pagination can crash the consumer — test that pagination is derived.
- A nested `data` array may include pagination at the envelope level — test that it is preserved.
- The service's 503 fallback omits pagination — test that it returns an empty list with pagination metadata.

---

### Task 1: Normalize furniture service pagination

**Files:**
- Modify: `src/services/furnitureService.ts`
- Create: `src/services/furnitureService.test.ts`

**Interfaces:**
- Consumes: `furnitureService.getAllFurniture(filters?: FurnitureFilters)`.
- Produces: a result with `furniture`, `success`, and `pagination` (`current`, `pageSize`, `total`, `pages`) for every response path.

- [x] **Step 1: Write focused failing tests**

Add tests that verify:
- Server pagination is preserved for a normal object response.
- Bare array and `{ furniture }` responses get pagination derived from the requested page/limit and returned list length.
- A nested `{ data, pagination }` response preserves its pagination.
- A rejected request with status 503 returns an empty list and pagination metadata.

- [x] **Step 2: Run the targeted tests and verify they fail**

Run: `npm test -- --watchAll=false --runInBand src/services/furnitureService.test.ts`
Expected: FAIL because the supported array, missing-metadata, and 503 paths omit pagination.

- [x] **Step 3: Normalize all service response paths**

Update `getAllFurniture` so every returned shape includes pagination, retaining server metadata when supplied and deriving missing values from filters and the returned furniture list.

- [x] **Step 4: Run the targeted tests**

Run: `npm test -- --watchAll=false --runInBand src/services/furnitureService.test.ts`
Expected: PASS for all response shapes and fallback cases.

- [x] **Step 5: Build the frontend**

Run: `npm run build`
Expected: build completes successfully.
