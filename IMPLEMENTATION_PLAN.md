# Digital Certificate Management System — Implementation Plan

## Goal

Build a responsive frontend demonstration for a fashion design training center. The application will support three authenticated demo roles (System Admin, Fashion Design Admin, Student) and a public certificate verification page. It will use the existing project setup where possible, persist demo data through a versioned localStorage repository layer, and remain structured for a future API backend.

## Initial workspace findings

- At the start of implementation, the workspace contained only the `.git` directory; the application was created as a new frontend project.
- The reference screenshot informed the visual direction only: warm white/cream surfaces, orange accents, dark navy navigation, restrained borders and shadows, polished cards, clear typography, and responsive layouts. The implementation uses original branding and copy.

## Progress

- [x] Phase 1 — Foundation and design system: Vite/React/TypeScript/Tailwind setup, shared visual foundation, typed domain, versioned localStorage repository, demo seed/reset, and role-aware dashboard shell.
- [x] Phase 2 — Public entry and shared workflows: public certificate lookup at `/verify` and `/verify/:certificateNumber`, with issued, pending, revoked, and not-found states. Verification exposes only the fields needed to confirm an issued certificate; internal revocation notes stay private.
- [x] Phase 3 — System Admin portal: account dashboard, user CRUD/search/filter/status controls, profile editing, system configuration, audit log, demo security controls, and local snapshot export/restore.
- [x] Phase 4 — Fashion Design Admin portal: center profile/assets, student and program management, explicit completion review, fee assignments/payments/discounts/reversals/receipts, certificate review/PDF/QR/revocation/reissue, public lookup history, and operational reports.
- [x] Phase 5 — Student portal: learner dashboard, protected profile edits, training history, fee/balance/payment receipt views, certificate previews/downloads, and copyable public verification links.
- [x] Phase 6 — Integration and review.

## Product boundaries

- Frontend only; no backend, database server, external API, or online payment integration.
- One-time software purchase context; no subscription billing.
- Exactly three authenticated roles: System Admin, Fashion Design Admin, and Student. Certificate verification remains public.
- No role/permission management module.
- System Admin manages platform users and platform settings, not the training center's institutional profile.
- Fashion Design Admin manages the institution and its operations. Training completion requires explicit admin confirmation; passing an expected end date does not auto-complete a student.
- Payment recording and certificate eligibility remain separate. Full payment is not a certificate prerequisite unless an institution setting explicitly enables that rule.
- localStorage is demonstration persistence only. Never store real credentials, secrets, or private signing keys, and do not describe frontend role checks as production security.

## Technical approach

1. Inspect the workspace and available runtime/tooling before selecting dependencies. Prefer a lightweight React + TypeScript + Vite setup with React Router and Tailwind only if the environment supports them cleanly. Add only libraries needed for forms, validation, icons, charts, and certificate/QR output.
2. Establish shared design tokens, typography, layout primitives, buttons, fields, tables, status badges, dialogs, notifications, and empty/loading/error states.
3. Keep components independent from persistence using this path: UI → hooks/services → repository interfaces → localStorage adapters. Version the storage envelope, centralize keys, validate loaded data, seed realistic Ethiopian demo records, and provide a safe demo reset action.
4. Define typed domain entities and relationships for users, students, programs, enrollments, payments, institution settings, certificates, audit events, and configuration. Avoid `any`.
5. Use role-specific route layouts and guards for the three portals. Keep `/verify/:certificateNumber` public. Provide a clearly labeled demo sign-in path for each role without presenting it as real authentication.
6. Build responsive layouts for desktop, tablet, and mobile, including compact/mobile navigation and usable tables/forms at narrow widths.

## Planned application structure

Adapt this to the chosen project setup and keep existing conventions if files appear later:

```text
src/
  app/                 # router, providers, route guards
  components/          # shared UI, forms, tables, dashboard pieces
  layouts/             # system admin, fashion admin, student, public
  features/
    auth/
    system-admin/
    fashion-center/
    students/
    training-programs/
    training-completion/
    fee-management/
    certificate-management/
    verification/
    reports/
  hooks/
  repositories/        # repository contracts and localStorage adapters
  services/            # workflows and derived business operations
  types/
  utils/
  constants/
  data/                # demo seed data
  styles/
```

## Delivery phases

### Phase 1 — Foundation and design system

- Confirm the project/toolchain and preserve suitable existing configuration if present.
- Set up the app shell, typography, color tokens, responsive navigation primitives, shared form/table/card/status components, and accessible interaction patterns.
- Define domain types, repository contracts, versioned storage handling, error recovery for invalid stored data, and demo seed/reset behavior.
- Create role-aware demo sign-in and route protection.

### Phase 2 — Public entry and shared workflows

- Build a welcome/login entry point and public certificate verification route.
- Resolve certificate numbers from the repository and show only verification-safe fields.
- Present valid, revoked, and unknown certificate states clearly. QR values should be verification URLs and must not include student-sensitive data.

### Phase 3 — System Admin portal

- Dashboard metrics and recent system activity derived from stored records.
- User list, search/filter, detail, create/update, and activate/deactivate flows for the three supported account types.
- System profile editing and demo password-change interface.
- General system configuration, audit log, security settings, and demonstrative backup/recovery screens. Clearly label backup/security operations as frontend demonstrations; do not claim real server actions.

### Phase 4 — Fashion Design Admin portal

- Dashboard with student/program/certificate/fee metrics, monthly enrollment and collection views, recent activity, and registrations.
- Institution profile and logo/seal/signature upload previews, kept separate from the System Admin profile.
- Student registration, list/search/filter, detail/profile editing, and account activation controls.
- Training program create/view/edit/archive flows and enrollment management.
- Training completion review, explicit completion confirmation, and completion history.
- Fee structures, student fee assignments, partial cash/bank payment recording, references, discounts with reasons, balances, payment history, printable receipts, and financial summaries. Preserve confirmed transaction history; use correction/reversal records rather than destructive edits.
- Certificate eligibility review, approval, generation/preview, unique numbering, QR verification URLs, PDF download/print, search, revocation with reason, and corrected reissue while preserving prior history.
- Verification history and printable/downloadable reports for students, programs, completion, certificates, collections, and balances.

### Phase 5 — Student portal

- Student dashboard with training, certificate, and fee summaries derived from their records.
- Profile viewing/editing of permitted fields and profile image preview; no self-editing of admin-approved certificate facts.
- Training history/status and dates.
- Fee totals, balances, payment history, and receipt access; no online payment flow.
- Certificate status, preview/download/print, number, and copyable public verification link.

### Phase 6 — Integration and review

- Connect workflows so student/program enrollment, completion, fees, approvals, issuance, revocation, and public verification use the same stored records.
- Ensure the initial demo data is internally consistent: one System Admin, one Fashion Design Admin, at least ten students, five programs, multiple enrollments/payments, varied training states, issued/pending/revoked certificates, and ETB amounts.
- Review empty/error states, responsive behavior, accessibility, persistence after refresh, and every role's navigation and business flows.
- When implementation is requested, run the available type/build checks and exercise the key routes/workflows; report any limitations clearly.

**Phase 6 review completed:** corrected the seed timeline so Liya Abebe's recorded completion and audit event precede the issued certificate; confirmed the seed contains 12 accounts (including 10 students), five programs, ten enrollments, payments, and issued/pending/revoked certificates. `npm run typecheck` and `npm run build` pass. Browser smoke checks confirmed the public home, issued and revoked verification views, and the dashboards for all three demo roles. Full CRUD, payment correction, certificate reissue, narrow-screen layout, persistence after a hard refresh, and the not-found verification state were not exhaustively exercised.

## Business rules to preserve

- A certificate may be reviewed only after explicit training completion is recorded.
- Certificate issuance requires an admin approval action.
- A certificate can be Pending, Issued, or Revoked; issued records are retained.
- Reissue creates a new certificate record linked to prior history rather than overwriting it.
- Remaining balance = assigned fee after discounts − confirmed payments, with reversals/corrections represented explicitly.
- Payment state does not silently determine certificate eligibility; any full-payment condition is an institution-configurable rule.
- Public verification exposes only institution, student name, program, certificate number, issue date, duration, and current status.

## Acceptance checklist

- [ ] Project setup reuses existing suitable tooling and adds no unnecessary dependencies.
- [ ] Shared design is consistent with the supplied visual direction and works on mobile/tablet/desktop.
- [x] Each authenticated role has a separate layout, dashboard, and role-appropriate navigation.
- [ ] Public verification is accessible without sign-in and handles valid/revoked/not-found numbers. (Issued and revoked states were smoke checked; not-found was not checked.)
- [ ] Data access is behind repository/service boundaries; no feature component reads or writes localStorage directly.
- [ ] Stored data is versioned, refresh-persistent, recoverable from malformed values, and resettable for demos.
- [x] Seed data meets the requested counts and financial/relationship consistency.
- [ ] Student, training, completion, payment, certificate, and reporting flows are connected and operational.
- [ ] Payment corrections preserve history; certificate revocation/reissue preserve history.
- [ ] No backend, online gateway, subscription billing, extra authenticated role, or role/permission management is introduced.
- [ ] Demo authentication and localStorage limitations are clearly represented in the interface.

## Implementation sequence after plan review

Start with workspace/toolchain inspection and the foundation. Then deliver vertical slices in this order: shared/public and role routing → System Admin → Fashion Admin core records and completion → fees → certificates/verification → Student portal → reports and responsive integration review. This keeps dependencies clear while bringing the central certificate lifecycle online early.




