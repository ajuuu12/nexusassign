# NexusAssign

AI-powered assignment management for colleges. Flutter Web front end, Node.js back end, local or Firebase storage.

## Run it

You need Node.js 22 or newer. Flutter is only needed if you change the interface.

    cd server
    npm install
    npm start

Open http://localhost:8080. Demo accounts (password `demo1234`):

| Role | Email |
|---|---|
| Admin | admin@nexus.edu |
| Teacher | teacher@nexus.edu |
| Student | student@nexus.edu |

`npm run reset` deletes local data and restores the demo. `npm test` runs the test suite.

## Add a student as a teacher

Open **Classes**, choose the year, then select **Manage class** and **Add student**. Enter the student's name, email and roll number. Use the generated password, generate another, or enter your own. After saving, **Copy password** copies just the password. Share it privately before closing the dialog. Students can change it from their account menu. Only an administrator can reset a lost password.

## Use it for a real college

1. Copy `server/.env.example` to `server/.env`. Set `DATA_DRIVER=local` for local storage, `DEMO_DATA=false`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
2. Run `npm run reset`, then `npm start`. The demo passwords are public, so never put the demo online with real students.
3. As admin, add in this order: academic year, teachers, classes, subjects, students (or import a list).
4. Serve it over HTTPS, through your host or a reverse proxy.

Local storage keeps everything in `server/data`; back that folder up. Run one server process per data folder.

## Vercel + Supabase deployment

The Vercel Root Directory may be the repository root **or** `server` (the existing project uses `server`). Both contain Vercel configuration, the committed Flutter build in `public/`, and an `api/nexus.js` function forwarding to the same Express handler. Use Framework Preset Other and Node.js 22 or newer. Both roots support `npm run vercel-build` to verify the artifacts. No Flutter install is needed for the committed UI.

In the existing NexusAssign Supabase project, run `server/supabase_schema.sql`
in the SQL editor (idempotent; adds missing analysis columns, supports fractional marks and restricts
all app tables to the server role). Keep the uploads bucket private. Do not run
this schema in an unrelated project. The Node driver translates the schema's
lowercase SQL identifiers to the app's camelCase properties.

Configure these Vercel **server-side** environment variables for the intended
environment (Production or Preview) and redeploy:
- `DATA_DRIVER=supabase`
- `SUPABASE_URL` (or `NEXT_PUBLIC_SUPABASE_URL`) and `SUPABASE_SERVICE_KEY` (server-only; also accepts `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY`). Never use the anon or publishable key here.
- `SUPABASE_BUCKET` defaults to the private `uploads` bucket.
- Optional `SESSION_SECRET` (stable random value, at least 32 characters) preserves sessions across Supabase key rotation. If omitted or shorter than 32 characters, Vercel derives a separate strong signing key from the server-only Supabase credential (a short value is used only as derivation context); rotating that credential or changing the context signs users out.
- `DEMO_DATA=false` for real data; never seed publicly known demo passwords into a real college
- `SUPABASE_PUBLISHABLE_KEY` (recommended) for server-side password verification; the service key is used only for privileged backend operations.
- No `ADMIN_EMAIL` or `ADMIN_PASSWORD` is needed on Vercel. Supabase Auth owns passwords; the original UI, roles, assignment data and private uploads are unchanged.

### First administrator / migrating from the old login

Run `server/supabase_native_auth.sql` on the existing project's SQL editor (included in the full schema for new installs). In Supabase **Authentication → Users**, create or confirm the actual school administrator's account using a unique password, then link the confirmed Auth user to the existing administrator profile. Run the following in the project's SQL editor, replacing the sample email. It only updates an unlinked single existing administrator:

```sql
update public.users p
set authid=a.id, email=lower(a.email), sessionv=coalesce(p.sessionv,0)+1
from auth.users a
where p.role='admin' and p.active and p.authid is null
  and (select count(*) from public.users where role='admin')=1
  and lower(a.email)='administrator@example.com'
  and a.email_confirmed_at is not null;
```

For a fresh install with no administrator profile, insert one using the verified Auth user ID as both the text profile ID and UUID authid. Only the database/project owner can grant the first administrator role. Existing staff/student profiles are preserved but need their native Auth accounts linked; new staff/student accounts and resets are handled from the administrator dashboard. `/api/health` reports `adminReady` after linkage, without exposing identities or secrets.

Verify `/api/health` and `/api/config` return JSON HTTP 200, then open the
homepage or `/login`. A Vercel platform 404 indicates a missing route or incorrect deployment root. If `/api/health` returns JSON 503, its fixed diagnostic code identifies missing configuration, invalid key, database or schema issues without exposing secrets. The app never falls back to ephemeral local storage or temporary signing keys on Vercel.

Teachers can create classes in the active academic year, enroll students and
manage their class-wise Students directory. If no academic year is active, an
administrator must activate one first. Teachers only see classes assigned to
them, and cannot change account roles or delete student accounts.

Student and teacher self-registration use the existing additive
`server/supabase_student_enrollment.sql` migration. Students select an active
class with an assigned teacher and submit their name, own email, roll number
and new NexusAssign password. Only an assigned teacher reviews the request
from Students. Teachers enter their name, department, email and password;
only the administrator reviews their request from Teachers. Both roles stay
inactive and their native Auth account unconfirmed until approved. No
verification email is sent: reviewers must check identity and email against
college records. Rejected accounts stay inactive; role and class permissions
cannot be set by applicants.

Roster changes are shared across dashboards. Removing a student without
academic records unassigns and deactivates their account, revokes their
application session, and removes them from active counts. Administrators
can review or restore the retained account under Inactive / removed.
Previously unassigned accounts are listed separately from enrolled students;
they are not automatically deactivated. Students with submissions or
extension records require an administrator-managed move to preserve their work.
Visible roster and approval pages refresh every 30 seconds, and also offer
manual refresh.


The teacher's Similarity tab shows identified students, their uploaded files,
copied-wording highlights, match scores, and a review decision. New submissions
schedule an automatic comparison using Vercel's background function lifecycle.
A check can still exceed the function's time limit; the screen indicates pending
or unreadable work and offers Check again. Typed PDFs, DOCX and supported text
are compared by wording; images and scanned PDFs use visual features (first four
pages of scans, no OCR). Other file formats can still be checked for exact
duplicates. These findings are signals for human review, not proof of copying.

The hosted upload limit is 4 MB in total per request; individual files use
authorized short-lived storage download links. Periodic reminders and large
analysis workloads still require a persistent worker or scheduled setup.

## Switch to Firebase

1. Create a project. Turn on Authentication (Email/Password), Firestore and Storage.
2. In Project settings > Service accounts, create a key. Keep the file private and outside the project folder.
3. Fill in the Firebase lines in `server/.env`.
4. Publish the locked-down rules: `firebase deploy --only firestore:rules,storage`.
5. `npm start`. The first administrator is created from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

The browser only talks to the Node server, which checks the role on every request.
The app reads whole collections for some overview pages, which suits a department or small college; watch Firestore read costs beyond that.

## Change the interface

Edit `app/lib`, then run `./build-web.sh` (Flutter 3.50 or newer). It places the build in both `server/public` (local) and `public` (Vercel).

## How the similarity checks work

They run on your own server; no student work is sent to an outside AI service.

- **Copied text** (PDF, DOCX, text, code): shared 5-word sequences plus shared vocabulary. Text from the question and reference files is ignored.
- **Same file or picture**: file fingerprint, and a visual fingerprint that survives resizing.
- **Handwriting** (JPG, PNG, WEBP, scanned PDF, first 4 pages): the contour-hinge method (Bulacu and Schomaker, 2007), which measures slant, curvature and roundness of pen strokes.

Handwriting was measured on 112 scanned pages by 38 writers from the public CVL database: 86% of same-writer pairs flagged, 0.15% of different-writer pairs flagged by mistake. The flag threshold was chosen on these same pages, and they are clean scans in Latin script. Expect weaker results on phone photos and other scripts. A flag is a reason to look, never proof.

Not compared: old .doc files, slides, spreadsheets, zip contents and pictures inside Word files. Handwritten words are not read, so handwritten answers are compared by style only.

## Rules built in

- Grace period: no penalty. Penalty days are counted from the end of the grace period, and each started day counts.
- The penalty is a share of the marks awarded, up to the limit you set. Teachers can waive it.
- An approved extension moves the deadline for that student only.
- Reminders appear in the app 24 hours and 3 hours before the deadline. No email or SMS is sent.
- Students can replace files until the work is graded or closed.

### Web loading performance
The sign-in and shared shell load first; each role's dashboards, assignment editor and review screens load on demand. The release build places the JavaScript (including deferred modules) and both CanvasKit variants in content-hashed `public/release/` directories. Only these static assets get an immutable one-year cache; HTML/bootstrap revalidate and all API responses remain `no-store`. If a tab remains open across a deployment and an old module is no longer available, Reload app recovers while keeping the same login session. `build-web.sh` generates both deploy directories and the Vercel checks validate the versioned entry and renderer. Supabase reads are batched by owned class/assignment scope and independent reads run concurrently without caching authentication or student records.
