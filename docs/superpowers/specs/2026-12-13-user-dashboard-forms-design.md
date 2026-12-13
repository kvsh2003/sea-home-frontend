# Regular User Dashboard Forms and CRUD Design

## Intent

Make the regular-user dashboard's existing forms and CRUD actions work end to end. A successful submission must be saved by the backend (or use an existing backend workflow), survive reloads, and show an accurate success or failure state. The user reported that dashboard forms and property actions appear inert.

## Current findings

- The dashboard's `properties` table is backed by an array that is never loaded from an API. The existing `/apartments/my-lent` request populates a different state. The Add Property button and property row actions have no handlers.
- Apartment records already reference their owner and support an `applied` status. The backend currently prevents regular users from creating apartments; its existing create path defaults to active. Existing property-request models represent tenant housing searches, not owner listings.
- The apartment router registers `GET /:id` before `GET /my-lent`, so the generic route can intercept the user's listing request. Image upload already authorizes the apartment owner, but soft deletion is admin-only, despite the intended owner-management flow.
- Withdrawal and company-partnership submit handlers only update local state or show success. Feedback writes to localStorage and reports success without a server write.
- The earnings collection has no backend loader or setter. Consequently the computed available balance stays at zero and the withdrawal button is disabled. The user chose to accept withdrawal requests for manual admin verification, not to promise payment based on that displayed balance.
- Visit-request edits, user profile operations, friend property requests, and friend account registration already have API paths; these should be checked and retained rather than replaced wholesale.
- The frontend does have an `AdminDashboard` with a company-application review table, which provides an existing pattern for manual withdrawal review.
- Both the frontend and backend repositories are available for this work.
- Maintenance and documents are currently display sections without a user submission form. No new workflows for them are implied by this request.

## Goals

1. Audit every regular-user dashboard section, form, and visible CRUD action; repair broken existing API calls and state refresh.
2. Make My Properties list the signed-in user's actual apartment records and support submitting, editing, and deleting owned listings.
3. Persist withdrawals, company applications, and feedback instead of reporting local-only success.
4. Preserve working APIs and existing product behavior where they already satisfy the workflow.
5. Show loading, validation, success, empty, and server-error states honestly. A failed request must not be presented as successful.
6. Keep user-owned data private and enforce ownership/role rules on the backend, not only in the UI.

## Non-goals

- No redesign of the dashboard or public listing pages.
- No automatic payouts, payment-provider integration, or automatic calculation of referral commissions.
- No new maintenance-request or document-upload product flow where the current dashboard has no submission form.
- No general redesign of the admin or company dashboards. Add only the admin withdrawal-review section needed for the agreed manual workflow.
- No reuse or alteration of tenant home-search requests to represent an owner listing.

## Approaches considered

1. **Frontend-only repairs:** make buttons/forms respond and store data locally. Rejected because state is lost across devices, API-backed workflows remain broken, and success can be false.
2. **Replace the dashboard data model and APIs wholesale:** rebuild all sections around a new API. Rejected because existing apartment, profile, visit, company, and property-request APIs already cover parts of the workflows and a rewrite adds unnecessary risk.
3. **Targeted end-to-end repairs (selected):** audit all dashboard sections, reuse working endpoints, correct broken integrations, and add narrowly scoped persistence and authorization only where missing. This best meets the user's request while preserving existing behavior.

## Design

### Dashboard audit and form behavior

- Inspect all dashboard tabs and visible actions, including overview/activity, bookings, properties, property requests, maintenance, documents, payments, earnings, favourites, friends, community, profile, and feedback.
- Keep existing backend-backed workflows where valid. Fix request payloads, response mapping, ownership, loading, and refresh where needed.
- Ensure profile, email/phone verification, avatar upload, visit-request edits, tenant property requests, friend property requests, and friend registration surface API errors and refresh from the saved result.
- Friend registration continues to use the existing authentication API. Never persist or log the temporary password in dashboard history/local state.
- Do not invent submission forms for display-only maintenance or documents sections. Their existing data/empty/error behavior should be checked as part of the audit.

### My Properties

- Load the table from the signed-in user's `/apartments/my-lent` records; do not use tenant property-search requests.
- Add a user-facing listing form based on the existing apartment fields and upload requirements. Submit through the existing apartment API.
- Permit `user` role creation with the authenticated user as owner. New user listings must be created with `applied` status (the existing schema's review-pending value); only an admin may change listing status. Never trust a client-supplied owner or status.
- Allow owners to edit and soft-delete only their own listings. An owner edit returns the listing to `applied` for admin review. Admin status changes remain available through existing admin-authorized apartment operations.
- Register `/my-lent` before the generic `/:id` route; retain the existing owner check for image uploads and authorize the owner for soft deletion as well as text edits.
- Use the Apartment model's existing `deletedAt` soft-delete field; do not add a deleted status. Existing public listings and the user's own list must exclude soft-deleted records.
- Preserve existing image URLs while editing listing details. Owners may append images through the existing authenticated upload endpoint; image removal/replacement is not part of this change.
- Display actual listing status and server-backed fields. Do not show fabricated views, inquiries, or ratings as if they were persisted metrics. Remove currently inert analytics, maintenance, and document actions from the property row menu rather than inventing unsupported workflows.
- Refresh the list from the API after successful create, edit, or delete; keep the form open and show the server error on failure.

### Existing workflows to reuse

- Visit-request editing uses the existing visit-request update API and reloads the user's appointments after success.
- Tenant property requests and friend property requests continue to use their existing request APIs and schemas.
- Profile, email, phone, and avatar operations continue through existing user APIs.
- Company partnership submission uses authenticated `POST /companies/request`. Map the visible form fields to the backend contract (`companyName` to `name`, `phoneNumber` to `phone`, plus business type, contact person, email, address, years/properties, and motivation). The backend already persists the request as pending; show duplicate/pending responses instead of local success.

### Feedback persistence

- Replace localStorage-only submission/listing with authenticated feedback API calls and a backend record tied to the current user.
- Use a dedicated feedback model and endpoints: the existing communications API does not expose a matching feedback submission route and must not flatten or lose the feedback category/rating fields.
- Users can submit feedback and view only their own feedback. Do not return or expose another user's feedback through the user endpoint.
- Preserve the existing subject, category, message, and optional rating fields.

### Withdrawal requests

- Add a persisted withdrawal-request record and authenticated user create/list operations, plus admin-only list/review/status operations.
- Persist amount, selected method, the submitted account details, status, timestamps, and owner. Restrict account-detail reads to the request owner and authorized admins; never log account details.
- Preserve the existing form's `bank`, `paypal`, `stripe`, and `crypto` methods and its single `accountDetails` text field; do not introduce provider-specific payout integration or collection fields.
- New requests have `pending` status. Admins may approve or reject; an admin may mark an approved request completed after an off-platform payment. No payment is initiated automatically.
- Enforce `pending -> approved|rejected` and `approved -> completed`; `rejected` and `completed` are terminal. Users cannot cancel a request, may submit a new request after a terminal state, and may have at most one non-terminal request at a time, enforced atomically against concurrent submissions. Rejection does not require a separate reason field in this first version.
- Keep the existing ¥5,000 minimum. Do not block or cap requests using the dashboard's currently empty earnings state, and do not display its computed ¥0 as a verified balance. Explain in the UI that each request is subject to admin balance verification and approval; do not promise a 3–5 day payment.
- Refresh the user's request list after submission and display pending/rejected/approved/completed states from the server.
- Add a withdrawal-review section to the existing `AdminDashboard`, following its company-application review pattern. Admins can view requests and their account details, approve or reject pending requests, and mark approved requests completed only after manual payment. Refresh the table after each successful action and show API failures.

### Errors and security

- Use the repository's existing API/service, authentication, and form patterns. Avoid silent local fallbacks that make failed requests look successful.
- Enforce authentication, ownership, and admin role at the backend for every new or changed route.
- Validate all form input server-side, including positive finite withdrawal amounts, allowed methods/status transitions, apartment fields, and user-owned identifiers.
- Do not expose stored payment details in unrelated dashboard responses or logs.

## Verification expectations

- Add focused backend tests for regular-user apartment create/update/delete ownership and status rules; withdrawal submission, owner isolation, admin review, and invalid amounts; feedback persistence and owner isolation; and company request integration where needed.
- Add frontend tests for property loading/actions and each repaired form's success/error behavior, especially that API failures do not show success and a withdrawal can be submitted without a populated earnings array.
- Run the targeted frontend/backend test suites and production builds.
- Manually exercise the dashboard with isolated sample data and a local test database: create/list/edit/delete a user listing; submit and reload feedback, company, and withdrawal requests; verify a different user cannot read or modify them; and verify admin review state changes. Do not use production credentials or data.

## Builder decisions

- Use the existing Apartment model's `applied` state for an owner listing awaiting review; do not add a competing listing model.
- Owner edits require renewed admin review.
- Apartment deletion uses the existing soft-delete field, and image edits preserve existing images while allowing additions only.
- Withdrawal requests are requests for manual verification, not proof of available funds or a promise to pay.
- Include an admin withdrawal-review UI in the existing `AdminDashboard`, as requested after discovering that the earlier assumption about no admin dashboard was incorrect.
- Keep withdrawal methods/account input aligned with the existing form and allow only one pending or approved request per user.
