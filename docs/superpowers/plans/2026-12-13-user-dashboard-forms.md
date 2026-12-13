# User Dashboard Forms and CRUD Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make regular-user dashboard forms and CRUD actions persist and work end to end, with admin review for withdrawals.

**Architecture:** Reuse the existing Apartment, company, user, visit-request, and property-request APIs. Add focused feedback and withdrawal persistence APIs, then connect small frontend services and dashboard sections to those APIs. Keep dashboard styling and existing working flows; enforce all ownership, role, and status rules in the backend.

**Tech Stack:** React 18, TypeScript, Ant Design, Create React App/Jest/Testing Library; Express 4, TypeScript, Mongoose 8, Jest/Supertest.

**Spec:** [../specs/2026-12-13-user-dashboard-forms-design.md](../specs/2026-12-13-user-dashboard-forms-design.md)

## Global Constraints

- New user-owned apartments are assigned to the authenticated user and start in `applied`; only admins can change listing status.
- Apartment deletion uses the existing `deletedAt` soft-delete field; users can manage only their own listings.
- Preserve existing apartment images on edit and permit additions through the existing authenticated upload endpoint; removal/replacement is out of scope.
- Feedback is tied to the authenticated user; users can only read their own feedback.
- Withdrawal methods remain `bank`, `paypal`, `stripe`, and `crypto`, with the existing `accountDetails` field and ¥5,000 minimum.
- Allow one non-terminal withdrawal per user; lifecycle is `pending -> approved|rejected` and `approved -> completed`. No user cancellation, and terminal requests may be followed by a new request.
- Withdrawals are subject to manual balance verification; do not integrate a payout provider, calculate referral commissions, or promise payment.
- Surface API failures; do not show success or use local storage as a successful fallback when persistence fails.
- Do not add maintenance or document submission workflows where none currently exist.

## Review Focus

1. A user's My Properties list must contain only their own apartments, and they must not update, upload images to, or delete another user's apartment; tests belong to Task 1.
2. Client-supplied owner or listing status values must not bypass `applied` review status; tests belong to Task 1.
3. `/apartments/my-lent` must reach its static handler rather than the generic `/:id` handler; route-order regression test belongs to Task 1.
4. Invalid amounts/methods, duplicate outstanding withdrawals, and invalid admin status transitions must be rejected; tests belong to Task 5.
5. Feedback, company, withdrawal, and property API failures must leave forms open and never show success; service/component tests belong to Tasks 2–6.

---

### Task 1: Secure regular-user apartment CRUD

**Files:**
- Modify: `../seahomenet-backend--user-and-control-panel/src/controllers/apartment.controller.ts`
- Modify: `../seahomenet-backend--user-and-control-panel/src/routes/apartment.routes.ts`
- Test: `../seahomenet-backend--user-and-control-panel/src/test/apartment-user-listings.test.ts`

**Interfaces:**
- Consumes: authenticated `req.user` with `id` and `role`; existing `Apartment` model and `deletedAt` field.
- Produces: authenticated `GET /api/apartments/my-lent`; user-owned create/update/upload/soft-delete behavior using existing routes.

- [ ] **Step 1: Write failing tests** named `registersMyLentBeforeApartmentId`, `createsUserListingAsAppliedAndOwnedByRequester`, `resetsOwnerEditsToApplied`, `allowsOnlyOwnerOrAdminToUploadImagesAndDelete`, `returnsOnlyRequesterListings`, `filtersDeletedListingsFromOwnerList`, and `doesNotExposeSoftDeletedApartmentById`.

```ts
expect(Apartment.create).toHaveBeenCalledWith(
  expect.objectContaining({ company: 'user-1', status: 'applied' })
);
expect(response.statusCode).toBe(403); // request made by a different user
```
- [ ] **Step 2: Run the targeted tests and confirm they fail** with the current route order, role restriction, editable owner/status fields, admin-only soft deletion, and public visibility of soft-deleted detail records. The existing owner image-upload check should pass and remain as a regression guard.

Run from the backend repository: `npm test -- --runTestsByPath src/test/apartment-user-listings.test.ts`

Expected: FAIL on route ordering and regular-user ownership behavior.

- [ ] **Step 3: Implement the minimum controller and route changes.** Place `GET /my-lent` before `GET /:id`; allow the regular-user role in create while forcing authenticated ownership and `applied` regardless of `agentId`; prevent regular users from changing `company` or status and reset their edits to `applied`; retain the existing owner check for image upload and authorize owners as well as admins for soft deletion; make public detail lookup return 404 for soft-deleted apartments.
- [ ] **Step 4: Run targeted tests and backend TypeScript build.**

Run: `npm test -- --runTestsByPath src/test/apartment-user-listings.test.ts && npm run build`

Expected: targeted tests pass and `tsc` exits successfully.

- [ ] **Step 5: Commit the backend apartment changes.**

### Task 2: Connect the My Properties dashboard

**Files:**
- Create: `src/components/user-dashboard/UserPropertiesSection.tsx`
- Modify: `src/pages/UserDashboard.tsx`
- Modify: `src/services/apartmentService.ts`
- Test: `src/components/user-dashboard/UserPropertiesSection.test.tsx`
- Test: `src/services/apartmentService.test.ts`
- Modify: `src/i18n/config.ts`

**Interfaces:**
- Consumes: authenticated Apartment API from Task 1; existing service methods `getMyLentApartments`, `createApartment`, `updateApartment`, `uploadApartmentImages`, and `deleteApartment`.
- Produces: a `UserPropertiesSection` that loads the signed-in user's apartments and supports view, create, edit, image addition, and soft delete; `ApartmentUpdateData = Omit<Partial<ApartmentData>, 'images'> & { images?: string[] }` permits existing image URLs while creation continues to accept `File[]`.

- [ ] **Step 1: Write failing service and component tests** named `getMyLentApartmentsUsesAuthenticatedEndpoint`, `rendersServerListingAndReviewStatus`, `viewActionOpensListingDetails`, `submitsListingAndRefreshes`, `appendsUploadedImageUrlsOnEdit`, `deleteActionSoftDeletesListing`, `omitsUnsupportedPropertyActions`, and `keepsFormOpenWhenMutationFails`.

```ts
expect(screen.getByText('Awaiting review')).toBeInTheDocument();
expect(screen.getByText('Property could not be saved')).toBeInTheDocument();
expect(screen.getByRole('button', { name: 'Add property' })).toBeInTheDocument();
```
- [ ] **Step 2: Run the focused tests and confirm the current inert/empty property section fails them.**

Run from the frontend repository: `CI=true npm test -- --watchAll=false --runInBand src/services/apartmentService.test.ts src/components/user-dashboard/UserPropertiesSection.test.tsx`

Expected: FAIL because the visible table is not bound to `getMyLentApartments` and actions are inert.

- [ ] **Step 3: Implement the focused property section.** Build the create/edit form from the required `ApartmentData` fields and existing 1–15 image limit; preserve existing image URLs, upload additions, then save the combined URL list through `updateApartment`; map `applied`, `active`, `rejected`, and `sold` to labels; show only server-backed fields; remove inert analytics/maintenance/document actions; confirm before soft delete.
- [ ] **Step 4: Run the focused tests and frontend production build.**

Run: `CI=true npm test -- --watchAll=false --runInBand src/services/apartmentService.test.ts src/components/user-dashboard/UserPropertiesSection.test.tsx && npm run build`

Expected: focused tests pass and the production build succeeds.

- [ ] **Step 5: Commit the frontend property changes.**

### Task 3: Persist company partnership applications

**Files:**
- Modify: `src/services/companyService.ts`
- Modify: `src/pages/UserDashboard.tsx`
- Test: `src/services/companyService.test.ts`
- Test: `src/pages/UserDashboard.test.tsx`
- Modify: `src/i18n/config.ts`

**Interfaces:**
- Consumes: existing authenticated `POST /api/companies/request` and its pending/duplicate response.
- Produces: `companyService.requestCompanyRole(input: CompanyRequestInput): Promise<CompanyRequestResponse>`, where `CompanyRequestInput` is `{ companyName: string; businessType: string; contactPerson: string; phoneNumber: string; email: string; address: string; yearsInBusiness: string | number; numberOfProperties: string | number; motivation: string; additionalInfo?: string }`; `CompanyRequestResponse` is `{ success: true; data: { _id: string; name: string; status: 'pending' | 'approved' | 'rejected' }; message: string } | { success: false; message: string }`.

- [ ] **Step 1: Write failing service and dashboard tests** named `submitsCompanyRequestWithBackendFieldNames` and `keepsCompanyFormOpenWhenRequestFails`.

```ts
expect(fetchMock).toHaveBeenCalledWith(
  `${API_BASE_URL}/companies/request`,
  expect.objectContaining({ method: 'POST' })
);
expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual(
  expect.objectContaining({ name: 'Example Realty', phone: '080-1234-5678' })
);
expect(screen.getByRole('dialog')).toBeInTheDocument(); // rejected request
```
- [ ] **Step 2: Run the focused test and confirm it fails** because the service has no request method.
- [ ] **Step 3: Implement `requestCompanyRole` and connect `handleWorkWithUsSubmit`.** Keep the form open on errors, surface the backend message for duplicate/pending applications, and close/reset only after a successful saved request.
- [ ] **Step 4: Run the focused test and frontend build.**

Run: `CI=true npm test -- --watchAll=false --runInBand src/services/companyService.test.ts src/pages/UserDashboard.test.tsx && npm run build`

Expected: service tests pass and the frontend builds.

- [ ] **Step 5: Commit the company application changes.**

### Task 4: Add persisted feedback

**Files:**
- Create: `../seahomenet-backend--user-and-control-panel/src/models/feedback.model.ts`
- Create: `../seahomenet-backend--user-and-control-panel/src/controllers/feedback.controller.ts`
- Create: `../seahomenet-backend--user-and-control-panel/src/routes/feedback.routes.ts`
- Modify: `../seahomenet-backend--user-and-control-panel/src/app.ts`
- Test: `../seahomenet-backend--user-and-control-panel/src/test/feedback.test.ts`
- Modify: `src/services/feedbackService.ts`
- Test: `src/services/feedbackService.test.ts`
- Modify: `src/pages/UserDashboard.tsx`
- Test: `src/pages/UserDashboard.test.tsx`
- Modify: `src/i18n/config.ts`

**Interfaces:**
- Backend: `POST /api/feedback` and `GET /api/feedback/my`; identity comes from `req.user`.
- Frontend: `FeedbackInput = { subject: string; message: string; category?: 'general' | 'bug_report' | 'feature_request' | 'complaint' | 'compliment' | 'suggestion'; rating?: number }`; `Feedback = { _id: string; subject: string; message: string; category: string; rating?: number; status: string; createdAt: string }`; `feedbackService.submitFeedback(input: FeedbackInput): Promise<{ success: boolean; data?: Feedback; message?: string }>` and `feedbackService.getMyFeedback(): Promise<{ success: boolean; data: Feedback[] }>` use backend response shapes.

- [ ] **Step 1: Write failing backend and frontend tests** named `createsFeedbackForAuthenticatedUser`, `listsOnlyFeedbackOwnedByRequester`, `rejectsInvalidFeedback`, `submitsFeedbackThroughApi`, and `keepsFeedbackFormOpenWhenApiFails`.

```ts
expect(savedFeedback).toEqual(expect.objectContaining({
  user: 'user-1', subject: 'App feedback', category: 'suggestion', rating: 4.5
}));
expect(screen.getByRole('dialog')).toBeInTheDocument(); // API rejection
expect(localStorage.getItem('seahome_feedback')).toBeNull();
```
- [ ] **Step 2: Run both focused test files and confirm they fail** because no feedback API exists and the current service succeeds from localStorage.
- [ ] **Step 3: Implement the Mongoose model, authenticated routes, user-scoped controller, app registration, and frontend service.** Keep the current feedback categories and optional 0–5 rating; do not accept user identity from the request body.
- [ ] **Step 4: Connect dashboard feedback submission and history to the service.** Make loading asynchronous; close/reset only after backend success; retain form state and show the server error on failure.
- [ ] **Step 5: Run the focused backend/frontend tests and both builds.**

Run from backend: `npm test -- --runTestsByPath src/test/feedback.test.ts && npm run build`

Run from frontend: `CI=true npm test -- --watchAll=false --runInBand src/services/feedbackService.test.ts src/pages/UserDashboard.test.tsx && npm run build`

Expected: focused tests pass and both builds succeed.

- [ ] **Step 6: Commit the feedback changes in their respective repositories.**

### Task 5: Add withdrawal request and review APIs

**Files:**
- Create: `../seahomenet-backend--user-and-control-panel/src/models/withdrawal-request.model.ts`
- Create: `../seahomenet-backend--user-and-control-panel/src/controllers/withdrawal.controller.ts`
- Create: `../seahomenet-backend--user-and-control-panel/src/routes/withdrawal.routes.ts`
- Modify: `../seahomenet-backend--user-and-control-panel/src/app.ts`
- Test: `../seahomenet-backend--user-and-control-panel/src/test/withdrawal.test.ts`

**Interfaces:**
- `POST /api/withdrawals` and `GET /api/withdrawals/my` for the authenticated owner.
- `GET /api/withdrawals/admin` and `PATCH /api/withdrawals/:id/review` for admins only; review body is `{ status: 'approved' | 'rejected' | 'completed' }`.
- `WithdrawalRequest` fields: `_id`, `user: string | { _id: string; name?: string; email?: string }`, positive `amount` of at least ¥5,000, `method: 'bank' | 'paypal' | 'stripe' | 'crypto'`, `accountDetails`, `status: 'pending' | 'approved' | 'rejected' | 'completed'`, and timestamps.
- `type WithdrawalMethod = 'bank' | 'paypal' | 'stripe' | 'crypto'`; `CreateWithdrawalInput = { amount: number; method: WithdrawalMethod; accountDetails: string }`. Request identity and initial status are never accepted from the client.

- [ ] **Step 1: Write failing tests** named `createsPendingWithdrawalForAuthenticatedOwner`, `rejectsInvalidAmountsAndMethods`, `allowsOnlyOneNonTerminalRequest`, `concurrentSubmissionsCreateOnlyOneOutstandingRequest`, `isolatesOwnerHistoryAndAccountDetails`, `restrictsReviewToAdmins`, and `enforcesWithdrawalTransitions`.

```ts
expect(savedRequest).toEqual(expect.objectContaining({
  user: 'user-1', amount: 5000, method: 'bank', status: 'pending'
}));
expect(response.statusCode).toBe(400); // amount below ¥5,000 or duplicate outstanding request
expect(response.statusCode).toBe(403); // non-admin review attempt
```
- [ ] **Step 2: Run the targeted test and confirm it fails** because no withdrawal model or routes exist.

Run from backend: `npm test -- --runTestsByPath src/test/withdrawal.test.ts`

Expected: FAIL because the withdrawal API is missing.

- [ ] **Step 3: Implement the model, authenticated user endpoints, admin guard, and transition validation.** Permit only `pending -> approved|rejected` and `approved -> completed`; enforce the one-outstanding-request rule atomically so concurrent submissions cannot bypass it; allow a new request only after the previous one is terminal; never log `accountDetails`.
- [ ] **Step 4: Run the targeted test and backend build.**

Run: `npm test -- --runTestsByPath src/test/withdrawal.test.ts && npm run build`

Expected: tests pass and backend build succeeds.

- [ ] **Step 5: Commit the backend withdrawal API.**

### Task 6: Connect user withdrawals and admin review

**Files:**
- Create: `src/services/withdrawalService.ts`
- Create: `src/services/withdrawalService.test.ts`
- Test: `src/pages/UserDashboard.test.tsx`
- Create: `src/components/admin/WithdrawalReviewSection.tsx`
- Create: `src/components/admin/WithdrawalReviewSection.test.tsx`
- Modify: `src/pages/UserDashboard.tsx`
- Modify: `src/pages/AdminDashboard.tsx`
- Modify: `src/i18n/config.ts`

**Interfaces:**
- `withdrawalService.createRequest(input: CreateWithdrawalInput): Promise<WithdrawalRequest>`, `getMyRequests(): Promise<WithdrawalRequest[]>`, `getAdminRequests(): Promise<WithdrawalRequest[]>`, and `reviewRequest(id: string, status: 'approved' | 'rejected' | 'completed'): Promise<WithdrawalRequest>`.
- User history and admin review use `WithdrawalRequest` records from Task 5; only owner/admin responses may include `accountDetails`.

- [ ] **Step 1: Write failing tests** named `createsAndReloadsPendingWithdrawal`, `submitsWhenEarningsAreEmpty`, `keepsWithdrawalDialogOpenOnApiFailure`, and `adminReviewShowsOnlyAllowedActions`.

```ts
expect(screen.getByText(/subject to admin verification/i)).toBeInTheDocument();
expect(screen.getByRole('dialog')).toBeInTheDocument(); // API rejection
expect(screen.getByRole('button', { name: 'Mark completed' })).toBeDisabled(); // pending
```
- [ ] **Step 2: Run the focused tests and confirm they fail** because the user handler is local-only and no admin withdrawal tab exists.
- [ ] **Step 3: Implement the typed service and user dashboard flow.** Keep the ¥5,000 minimum; remove the zero-earnings disable/cap and the computed ¥0 balance display; replace the guaranteed-payment message with manual verification/approval copy; load statuses from the server.
- [ ] **Step 4: Implement `WithdrawalReviewSection` and add it as an AdminDashboard tab.** Show request owner, amount, method, submitted account details, and status; expose only valid admin transitions; refresh after successful review; surface API failures.
- [ ] **Step 5: Run focused frontend tests and production build.**

Run: `CI=true npm test -- --watchAll=false --runInBand src/services/withdrawalService.test.ts src/pages/UserDashboard.test.tsx src/components/admin/WithdrawalReviewSection.test.tsx && npm run build`

Expected: focused tests pass and the frontend builds.

- [ ] **Step 6: Commit the user/admin withdrawal UI changes.**

### Task 7: Audit existing dashboard flows and manually verify end to end

**Files:**
- Review and change only if a concrete failure is found: `src/pages/UserDashboard.tsx`
- Review and change only if a concrete failure is found: relevant existing frontend services and `../seahomenet-backend--user-and-control-panel/src/controllers` or `../seahomenet-backend--user-and-control-panel/src/routes`
- Add regression tests beside each existing test suite for any additional API mismatch discovered.

**Interfaces:**
- Retain existing endpoints for profile/email/phone/avatar, visit-request edits, tenant property requests, friend property requests, and friend registration.
- Do not create maintenance or document submission flows absent from the current product.

- [ ] **Step 1: Manually audit every dashboard section and its visible form/action** against the matching API: overview/activity, bookings, properties, property requests, maintenance, documents, payments, earnings, favourites, friends, community, profile, and feedback. Confirm each existing form reports API failure honestly and reloads server data after success.
- [ ] **Step 2: For each concrete failure found, add a focused failing regression test before changing the handler/service**, then implement the smallest API/payload/state correction and rerun that test.
- [ ] **Step 3: Run complete targeted suites and builds in both repositories.**

Backend: `npm test && npm run build`

Frontend: `CI=true npm test -- --watchAll=false --runInBand && npm run build`

Expected: all tests and builds pass.

- [ ] **Step 4: Use a fresh local database named `seahome_dashboard_validation_<timestamp>` and a browser session to create sample users (owner, different user, admin).** Configure it through the backend's supported local settings without reading or changing the existing frontend `.env`. Verify apartment create/list/edit/image-add/delete; feedback submit/reload and owner isolation; company request persistence; withdrawal submit/reload, duplicate blocking, admin review transitions, and non-admin denial; then exercise the existing profile, visit, request, friend, and favourite flows. Do not use production credentials or data.
- [ ] **Step 5: Stop local services and remove only the explicitly named `seahome_dashboard_validation_<timestamp>` database/data created for this verification.**
- [ ] **Step 6: Commit any audit fixes and record the targeted/manual verification results.**
