# Manual End-to-End Test Guide

Use this guide to manually review the Atelier Certificate Management demo from account setup through public certificate verification. It is written for the current frontend demo and its local browser data.

> **Demo limitation:** role selection is simulated, and records are stored in this browser. This is not production authentication, a server backup, or a real payment system.

## 1. Prepare the test run

1. Start the app with `npm run dev` and open the local address shown in the terminal.
2. If you want a clean run, sign in to any workspace and choose **Reset demo data** in the left sidebar. Confirm the reset. This replaces all local demo changes with the original sample data.
3. If you need to keep current work, first export a snapshot from **System Admin → Backup & recovery**. A reset or snapshot restore replaces local records.
4. Record the browser size used for the run. Repeat the layout checks at about 1280px wide, 768px wide, and 375px wide.

### Seed records to recognize

| Record | Sample value |
| --- | --- |
| System Admin | Selamawit Bekele · `admin@atelier.demo` |
| Fashion Design Admin | Mekdes Tadesse · `center@atelier.demo` |
| Student | Liya Abebe · `FD-2026-001` · `liya@example.demo` |
| Programs | Fashion Design, Pattern Making, Garment Construction, Textile Design, Advanced Fashion Design |
| Issued certificate | `CERT-2026-0001` · Liya Abebe |
| Pending certificate | `CERT-2026-0002` · Rahel Alemu |
| Revoked certificate | `CERT-2025-0042` · Saron Mekonnen |

The demo has one System Admin, one Fashion Design Admin, ten students, five programs, and sample enrollments and payments. The student workspace selector opens the first student account, Liya.

## 2. Check the public entry and role access

- [ ] On the home page, confirm all three workspace cards appear: System administrator, Fashion center admin, and Student.
- [ ] Open **Verify a certificate** without selecting a role. Confirm the page loads without sign-in.
- [ ] Sign in to each role by returning home, selecting the role card, and opening its workspace.
- [ ] After creating more than one account for a role, confirm the home page offers a demo account selector so you can open each account separately.
- [ ] Check that each role has its own sidebar and dashboard.
- [ ] While signed in to one role, try opening a different role’s route directly (for example, open `/system/users` while signed in as Student). Confirm the app redirects to the signed-in role’s workspace.
- [ ] Sign out from the profile menu and confirm the app returns to the public home page.

## 3. Test the System Admin workspace

Sign in as **System administrator**.

### Dashboard and users

- [ ] Confirm the dashboard shows the seeded account counts: 12 total, 1 Fashion Admin, and 10 students.
- [ ] Open **Users** and search for `Liya Abebe`; clear the search and try filtering by System Admin, Fashion Admin, and Student.
- [ ] Open an account’s details, then edit its name, email, or phone and save. Confirm the table updates.
- [ ] Create a demo account with a unique email. Confirm it appears in the table and the role counts update. Try the same email again and confirm duplicate email validation appears.
- [ ] Confirm the System Admin account status is **Active** after a reload. There should be no Activate or Deactivate action in this screen.
- [ ] Create one additional System Admin and one additional Fashion Design Admin. Confirm both appear as separate accounts.
- [ ] Confirm Students can be viewed but not edited from this page, and that the create form offers only System Admin and Fashion Design Admin roles.
- [ ] Open **Students by Fashion Design Admin**. Expand each admin and confirm the assigned student list and program names are shown.
- [ ] Confirm the new account, edit, and other administrative changes appear in **Audit logs**.
- [ ] On the dashboard, confirm **Account distribution**, **Account status**, and **Recent administrative activity** are absent.

### Profile, configuration, and demo security

- [ ] Open **My profile**. Edit permitted profile fields and save; confirm the profile view updates.
- [ ] Upload a profile photo, save, reload, and confirm the image remains. Change it to another image and save again. Try an invalid file or an image over 3 MB and confirm it is rejected.
- [ ] Open **Configuration**. Change the platform name, support email, date format, or session timeout; save and confirm the saved indicator appears.
- [ ] Toggle the maintenance notice and confirm the demo indicator changes. Confirm this does not block workspace access.
- [ ] Open **Security**. Toggle the demo two-step sign-in and notification preferences. Confirm the UI saves the preference and clearly labels these controls as demonstrations.

### Snapshot export and restore

- [ ] Open **Backup & recovery** and download a JSON snapshot.
- [ ] Make a small demo change, then restore the downloaded snapshot. Confirm the prior records return and the newer change is gone.
- [ ] If checking invalid-file handling, choose a non-snapshot JSON file. Confirm it is rejected and existing data remains.

## 4. Test Fashion Design Admin operations

Sign out, return home, and select **Fashion center admin**.

### Institution and program records

- [ ] Confirm the Fashion Design Admin sidebar has no **Fashion center** page and the old `/center/institution` address redirects to **Settings & profile**.
- [ ] In **System Admin → Users**, edit a Fashion Design Admin and upload a full certificate template as an image or PDF. Confirm the selected template is shown in account details and can be downloaded.
- [ ] For an image template, issue a test certificate and confirm the uploaded image is used as its background.
- [ ] Open **Settings & profile**, change the Fashion Design Admin name and phone, upload/change a profile image, save, and reload. Confirm the details and header avatar update.
- [ ] Open **Change password**, enter matching and mismatching new passwords. Confirm mismatch validation and the local-demo notice for valid entries.
- [ ] Open **Training programs** and edit a program description or fee. Confirm existing student fee assignments do not silently change.
- [ ] Deactivate an active program and confirm it is shown as inactive and is no longer offered for student enrollment. Activate it again.
- [ ] Confirm **Current student enrollments** is not shown on the Training programs page.
- [ ] Confirm the dashboard does not show **Monthly student enrollment**, **Recent activities**, or **Recent student registrations**.
- [ ] Create a clearly named temporary program such as `Manual Test Program`. Confirm it appears in the catalog and dashboard count.
- [ ] Archive and reactivate that temporary program. Confirm archived programs are not offered for new enrollment. Keep the original seed programs unchanged.

### Register a learner and connect training records

Use a new test learner so the seed certificate records stay intact. If you created a second Fashion Design Admin, sign out and choose that exact admin account from the home-page demo account selector before registering this learner.

1. Open **Students** and register a learner such as `Manual Test Learner` with a unique email such as `manual.test.2026@example.demo`.
2. Choose an active responsible Fashion Design Admin, an active program such as **Pattern Making**, a named batch such as `Batch 2026-B`, and a start date.
3. Enter an optional first payment amount and method. Confirm registration creates the student, enrollment, student ID, fee assignment, and confirmed payment together. Repeat with amount `0` and confirm no payment record is added.
4. Search for the learner, open the student details, and confirm the program and current training status are shown.
5. Edit the learner’s contact information and confirm it is saved.

- [ ] Test duplicate student email validation by attempting to register another student with the same email.
- [ ] Return to **System Admin -> Users**, expand the selected Fashion Design Admin, and confirm the new learner is listed under that administrator.
- [ ] Open **Training programs → Enroll student** and enroll an existing active student in a different program. Confirm the enrollment and fee assignment appear.
- [ ] Try an already-active duplicate student/program enrollment and confirm the app rejects it.

### Confirm training completion

1. Open **Training completion** and search for the Manual Test Learner.
2. Choose **Confirm complete**, check the requirements confirmation box, and submit.
3. Confirm the enrollment changes to completed and a completion event appears in completion history and audit history.
4. Open **Certificates** and confirm this enrollment is eligible for review.
5. Before issuing its certificate, use **Reopen** on this test enrollment and confirm it returns to in-progress and is no longer eligible for certificate review.
6. Confirm completion again so the test can continue.

Expected rule: reaching the expected end date alone must not mark a student complete.

### Fees and payment history

For the Manual Test Learner’s Pattern Making enrollment (seed fee is ETB 12,000):

- [ ] Confirm the assigned fee and outstanding balance are shown.
- [ ] Record a partial cash payment of ETB 3,000. Confirm the payment appears in history, the balance falls to ETB 9,000, and the payment receipt can be previewed or printed.
- [ ] Try to record a payment larger than the remaining balance. Confirm validation blocks it.
- [ ] Apply an ETB 1,000 discount with a reason. Confirm the reason is retained and the balance becomes ETB 8,000.
- [ ] Reverse the ETB 3,000 payment with a reason. Confirm the original record remains visible as reversed and the outstanding balance returns to ETB 11,000.
- [ ] Record a new payment of ETB 4,000. Confirm the balance becomes ETB 7,000.
- [ ] Test payment search, student filter, and date filters.
- [ ] Confirm the System Admin dashboard assigns the payment to the Fashion Design Admin who recorded it and to the enrollment's named batch.

The certificate policy starts with full payment **not required**. For an optional policy check, before issuing the test learner's certificate, enable the full-payment requirement and confirm **Approve & issue** is unavailable while a balance remains. Record the remaining balance as a payment, confirm issuance becomes available, then restore the setting to **not required**. If you skip this branch, leave the seeded policy unchanged and continue.

### Certificate lifecycle and verification

1. In **Certificates**, find the completed Manual Test Learner and choose **Start review**. Confirm a unique pending certificate number is created.
2. Choose **Approve & issue**. Confirm the certificate status changes to issued and an issue date appears.
3. Preview and download the certificate PDF. Confirm the name, program, certificate number, and QR/verification link are present.
4. Open the QR/link or go to public verification and enter the new certificate number. Confirm the page reports a valid issued certificate and exposes only public certificate details.
5. Revoke the test certificate with a reason. Confirm its status becomes revoked and the public page says it is no longer valid. Confirm the private revocation reason is not shown publicly.
6. Reissue the revoked test certificate with correction details. Confirm a new number is issued and linked to the prior record. The old number must remain revoked; the new number must verify as issued.
- [ ] Confirm **Verification** history records lookups, including the issued and revoked checks.

### Reports

- [ ] Open **Reports** and review student, program, completion, certificate, collection, and balance summaries.
- [ ] On the System Admin dashboard, review **Collections by Fashion Design Admin and batch**. Confirm each admin/batch row shows confirmed collection, reversed value, and payment record count. Check the totals against the payments entered above.
- [ ] Export the available CSV reports and confirm they open with the expected headers and records.
- [ ] Compare a displayed balance against the fee assignment, discount, and confirmed payments for the test learner.

## 5. Test Student workspace

Sign out, return home, and select **Student**. The demo selector opens Liya Abebe’s seeded account.

- [ ] On the dashboard, confirm the Fashion Design training is completed, certificate `CERT-2026-0001` is issued, and the balance is ETB 0.
- [ ] Open **My profile**. Edit email or phone and save. Confirm official name and student ID are read-only. If testing photo upload, use a small local image and confirm its preview.
- [ ] Open **My training**. Confirm program, dates, completion status, and admin confirmation are visible.
- [ ] Open **My fees**. Confirm the two Liya payments total ETB 18,000 and the balance is ETB 0. Open and print a receipt.
- [ ] Open **My certificates**. Preview and download the issued certificate, and open or copy its public verification link.
- [ ] Confirm pending and revoked certificate cards do not offer a valid-certificate print/download action.
- [ ] Confirm the student cannot edit official certificate facts or record a payment.

## 6. Test public certificate lookup states

Sign out first, then use **Verify a certificate** without entering a workspace.

- [ ] Enter `CERT-2026-0001`. Expect **valid / issued** and Liya’s public certificate details.
- [ ] Enter `CERT-2026-0002`. Expect a pending/review state, not a valid issued credential.
- [ ] Enter `CERT-2025-0042`. Expect a revoked warning; private revocation notes must remain hidden.
- [ ] Enter `MANUAL-UNKNOWN-0001`. Expect a not-found result and a way to try another number.
- [ ] Try leading/trailing spaces or a mixed-case lookup if the UI allows it. Confirm the lookup is normalized or gives a clear result.

## 7. Persistence, responsive layout, and accessibility

- [ ] Make a harmless profile or configuration change, reload the browser page, and confirm it persists.
- [ ] Resize to 1280px, 768px, and 375px widths. Check that navigation, cards, dialogs, forms, and tables remain usable; tables may scroll horizontally.
- [ ] Use keyboard Tab/Shift+Tab through workspace navigation, forms, and dialogs. Confirm focus is visible, labels are understandable, and dialogs can be closed without saving.
- [ ] Check that error messages appear for required fields and invalid values, and that a failed save does not create a partial record.
- [ ] Confirm demo mode and local-only storage notices remain visible in authenticated workspaces.

## 8. Finish and record results

- [ ] Write down any failed step, exact page, action, and visible error message.
- [ ] If you want to discard all test records, choose **Reset demo data** and confirm. This is destructive to local demo changes.
- [ ] If you want to retain the test records, export a snapshot before closing the browser.

| Area | Pass / Fail / Not tested | Notes |
| --- | --- | --- |
| Public entry and role access |  |  |
| System Admin |  |  |
| Students and programs |  |  |
| Completion workflow |  |  |
| Fees and receipts |  |  |
| Certificate issue/revoke/reissue |  |  |
| Student workspace |  |  |
| Public verification |  |  |
| Reports and exports |  |  |
| Persistence and responsive/accessibility |  |  |
