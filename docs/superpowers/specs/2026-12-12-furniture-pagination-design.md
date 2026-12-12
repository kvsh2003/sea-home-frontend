# Furniture Pagination Response Design

## Intent

Prevent the furniture listing page from crashing when the furniture API service returns a supported response without pagination metadata.

## Goals and non-goals

- Ensure every `getAllFurniture` result includes pagination metadata.
- Preserve server-provided pagination; derive defaults from the request and returned furniture when metadata is absent.
- Do not change backend behavior, listing UI, or pagination semantics when server metadata exists.

## Approaches

- **Normalize responses in the service (chosen):** one service contract covers backend responses, empty fallbacks, and service-unavailable responses.
- **Guard only in `FurniturePage`:** smaller local guard, but callers still receive inconsistent response shapes.

The service is the source of the inconsistent shapes, so normalization there fixes the contract at its boundary.

## Constraints and implementation calls

- Keep the existing `{ furniture, success }` response fields.
- Use requested `page`/`limit` with defaults of `1`/`12` for missing pagination; derive `total` from the returned list and `pages` from that total and page size.
- Add focused tests for metadata preservation, missing metadata, and the 503 fallback.
