# Server Migration Notes

The plan for moving the server from JavaScript to TypeScript.
**Status: finished.** The only box left is the hosting one in Phase 8.
Work on the `refactor/server-typescript-migration` branch.

## How to use this plan

- Do the phases in order. Do not start a phase until the one before it is committed.
- **Commit after every phase.** Each phase ends with a suggested commit message.
- Tick the boxes (`- [x]`) as you go, and include this file in the phase's commit.
  That way the notes always show what is done and what is left.
- The server must start and pass the checks at the end of every phase, not only at the end.
  JavaScript and TypeScript files can live side by side until Phase 7.

## Rules for the whole migration

1. **Types only.** Do not change what the server does. Every route keeps the same URL,
   status codes, JSON keys and messages, even the ones with typos. Known problems go in
   "After the migration" at the bottom, not into a migration commit.
2. **Beginner-level TypeScript**, the same style as the client:
   - plain `type`s that list fields
   - `function` declarations instead of arrow functions stored in `const`
   - no generics, no utility types (`Partial`, `Pick`, `Omit`), no `as any`
   - short comments in plain English that explain why, not what
3. **Imports keep ending in `.js`**, even inside `.ts` files
   (`import { pool } from "../db/connection.js"`). It looks odd but it is correct for Node.
4. **Rename with `git mv`** so each file keeps its history.
5. **Do not reformat lines you are not changing.** The server has no Prettier yet,
   and mixing formatting into these commits makes them hard to read.
6. **Testing uses the Supabase database in `.env`.** The route check makes its own test user,
   only touches that user's data, and deletes the user at the end.
   **Never run `npm run import` against it: that command drops every table.**
7. `strictNullChecks` is on and the rest of `strict` is off, the same as the client.

## The checks to run at the end of every phase

Run these from the `server` folder:

1. `npm run typecheck` passes with no errors.
2. `npm run build` passes.
3. `npm run dev` starts the server.
4. With the server running, `node route-check/check-routes.js compare` (in a second terminal)
   says that all results match. It prints anything that is different.

The route check calls the port in `.env`. If that port is taken, start the server on another one
and tell the check where it is: `PORT=8101 npm run dev`, then
`CHECK_URL=http://localhost:8101 node route-check/check-routes.js compare`.

If a check fails, fix it before committing.

## The 20 routes

Every one of these must behave the same before and after.

| Area          | Routes                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------ |
| Root          | `GET /`                                                                                          |
| Auth          | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`, `GET /api/auth/validate`, `PUT /api/auth/profile/edit` |
| Categories    | `GET /api/categories`, `GET /api/categories/spend-by-category`                                   |
| Bills         | `GET /api/bills`, `POST /api/bills`, `PUT /api/bills/:slug`, `DELETE /api/bills/:slug`           |
| Budgets       | `GET /api/budgets`, `POST /api/budgets`, `PUT /api/budgets/:slug`, `DELETE /api/budgets/:slug`   |
| Subscriptions | `GET /api/subscriptions`, `POST /api/subscriptions`, `PUT /api/subscriptions/:slug`, `DELETE /api/subscriptions/:slug` |

---

## Phase 0: Safety net (no code changes)

Record how the JavaScript server behaves, so every later phase can be compared with it.

- [x] Confirm the Supabase database in `.env` can be reached and has the 13 categories.
- [x] Write a route check that calls all 20 routes: `route-check/check-routes.js`. It covers:
  - the normal case for every route
  - no token and a bad token on every protected route (401)
  - an empty form on each add and edit route (400 with the error list)
  - an amount of 0, a past date, a bad date and an unknown category (400)
  - a slug that does not exist on each edit and delete route (404)
  - registering the same user twice (409), an unknown email and a wrong password (403)
  - which websites are allowed to call the API (CORS)
- [x] Hide the values that change on every run: ids, slugs, tokens and timestamps.
- [x] Save the "before" results: 104 of them, in `route-check/before.json`.
      **Do not run `save` again during the migration**, or there is nothing left to compare with.
- [x] Run the check again and confirm it gives the same results on unchanged code.
- [x] Record the real JavaScript type of each column (the table in Phase 2).

**Commit:** `docs(server): add TypeScript migration plan and route check`

## Phase 1: Setup

Add the tools. No source file changes yet.

- [x] Install as dev dependencies: `typescript` (same version as the client), `tsx`, `@types/node`,
      `@types/express@4` (the server uses Express 4, and the version 5 types do not match it),
      `@types/cors`, `@types/bcrypt`, `@types/jsonwebtoken`, `@types/pg`.
- [x] Add `tsconfig.json`: `module` and `moduleResolution` set to `nodenext`, `target` `ES2022`,
      `rootDir` `src`, `outDir` `dist`, `allowJs` `true` (until Phase 7), `strict` `false`,
      `strictNullChecks` `true`, `skipLibCheck` `true`, `esModuleInterop` `true`. Include `src`.
- [x] Update the scripts in `package.json`:
  - `dev`: `tsx watch src/index.js`
  - `build`: `tsc`
  - `start`: `node dist/index.js`
  - `typecheck`: `tsc --noEmit`
  - `import`: `tsx src/utils/import-database.js`
- [x] Change `"main"` in `package.json` to `dist/index.js`.
- [x] Add `dist/` to `server/.gitignore`.
- [x] Add the missing names to `.env.example` (names only, no values):
      `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL_NETLIFY`.
- [x] Run the checks. `npm run build` then `npm start` must also work, running the built copy.

**Commit:** `chore(server): add TypeScript tooling`

## Phase 2: Types and shared files

- [x] Create `src/types/domain.ts` with plain types:
  - one type per table row: `User`, `Category`, `Bill`, `Subscription`, `Budget`
  - `TokenPayload`: what is stored inside the login token (`id`, `sub`, `slug`)
  - `FormErrors` and the result of the validate functions (`formIsValid`, `data`, `errors`)
  - `CategorySpend`: the result of the spend-by-category route
- [x] **Write the row types from this table, not from the client's types or `sql/database.sql`.**
      It is what the server's code really receives from the database:

  | Columns                                                  | Type in the server                   |
  | -------------------------------------------------------- | ------------------------------------ |
  | `id`, `user_id`, `category_id`                           | `number`                             |
  | `amount`, `cost`, `income`                               | `string` (`"42.50"`, not `42.5`)     |
  | `due_date`, `renewal_date`, `created_at`, `updated_at`   | `Date` (becomes text when sent)      |
  | `is_paid`, `is_active`                                   | `boolean`                            |
  | everything else                                          | `string`                             |

  On a user, `first_name` and `last_name` are `null` until the profile is filled in.

- [x] `src/db/connection.js` → `connection.ts`.
- [x] `src/utils/helpers.js` → `helpers.ts`: type the parameters and return values of
      `generateSlug`, `checkExistingUser` and the four `validate...Form` functions.
- [x] To label query results, use a plain annotation such as `const bills: Bill[] = result.rows;`
      instead of generics.
- [x] Run the checks.

**Commit:** `refactor(server): add shared types and migrate db and helpers`

## Phase 3: Login middleware and `req.token`

- [x] Create `src/types/express.d.ts`. It tells TypeScript that `req.token` exists and holds a
      `TokenPayload`. This is the one file that uses an advanced feature, so give it a comment at
      the top that says what it is for and that it does not need to be understood line by line.
- [x] `src/middleware/auth.middleware.js` → `auth.middleware.ts`: type `req`, `res` and `next`
      with `Request`, `Response` and `NextFunction` from Express.
- [x] `JWT_SECRET` can be missing as far as TypeScript knows. Read it as
      `process.env.JWT_SECRET || ""` with a comment. This behaves the same as today
      (an empty secret is rejected the same way a missing one is).
- [x] `jwt.verify` can return plain text or an object. Keep the behaviour the same and add a
      comment where the result is stored on `req.token`.
- [x] Run the checks, paying attention to the "no token" and "bad token" results.

**Commit:** `refactor(server): migrate auth middleware to TypeScript`

## Phase 4: Auth

- [x] `src/controllers/auth.controller.js` → `auth.controller.ts`
      (`registerController`, `loginController`, `profileController`, `editProfileController`).
- [x] `src/routes/auth.routes.js` → `auth.routes.ts` (includes the small `/validate` handler).
- [x] Type every handler as `(req: Request, res: Response)`.
- [x] Add comments for the parts that are easy to forget: why the password is hashed, what goes
      inside the token, why the password is removed before the profile is sent back.
- [x] Run the checks.

**Commit:** `refactor(server): migrate auth routes and controller to TypeScript`

## Phase 5: Categories and bills

- [x] `src/controllers/categories.controller.js` → `.ts` (`getCategories`, `getCategorySpend`).
- [x] `src/routes/categories.routes.js` → `.ts`.
- [x] `src/controllers/bills.controller.js` → `.ts` (get, add, update, delete).
- [x] `src/routes/bills.routes.js` → `.ts`.
- [x] Run the checks.

**Commit:** `refactor(server): migrate categories and bills to TypeScript`

## Phase 6: Subscriptions and budgets

- [x] `src/controllers/subscriptions.controller.js` → `.ts` (get, add, update, delete).
- [x] `src/routes/subscriptions.routes.js` → `.ts`.
- [x] `src/controllers/budgets.controller.js` → `.ts` (get, add, update, delete).
- [x] `src/routes/budgets.routes.js` → `.ts`.
- [x] Run the checks.

**Commit:** `refactor(server): migrate subscriptions and budgets to TypeScript`

## Phase 7: Entry file and scripts

- [x] `src/index.js` → `index.ts`. The list of allowed sites for CORS is built from
      `CLIENT_URL` and `CLIENT_URL_NETLIFY`, which can be missing. Build the list so missing
      ones are skipped; the sites that are allowed stay the same.
- [x] `src/utils/import-database.js` → `import-database.ts`.
- [x] Update the scripts: `dev` → `tsx watch src/index.ts`, `import` → `tsx src/utils/import-database.ts`.
- [x] Set `allowJs` to `false` in `tsconfig.json`.
- [x] Confirm no JavaScript is left: `git ls-files server/src | grep '\.js$'` prints nothing.
- [x] Run the checks, including `npm run build` then `npm start`.

**Commit:** `refactor(server): migrate entry file and finish TypeScript migration`

## Phase 8: Final check

Nothing new is written here. This phase proves nothing was missed.

- [x] All 15 original files are now `.ts` (5 controllers, 5 routes, middleware, connection,
      helpers, import script, index), plus the new `types/domain.ts` and `types/express.d.ts`.
- [x] Every box in Phases 0 to 7 is ticked.
- [x] `npm run typecheck` and `npm run build` pass.
- [x] The full route check matches the "before" results for all 20 routes, run twice:
      once with `npm run dev` and once with the built copy (`npm run build` then `npm start`).
- [x] The import script works. It drops every table, so it was tested on a throwaway Postgres
      database, **never** the Supabase one. It needs the `sql/database.sql` from `develop`
      (see "After the migration").
- [x] Run the client against the TypeScript server and click through, using a new test account:
      register, login, add, edit and delete a bill, a budget and a subscription, edit the
      profile, log out.
- [x] Search for leftovers: `any` added by hand, `@ts-ignore`, `@ts-expect-error`, `as never`,
      commented-out code added during the migration.
- [x] Every file has comments in the right places and reads at beginner level.
- [x] Update the root `README.md` so it says how to run the server now (`npm run dev`,
      `npm run build`, `npm start`).
- [x] Update this file: move anything unfinished to "After the migration".
- [ ] **Hosting (the owner needs to do this):** wherever the server is deployed, the build
      command must become `npm run build` and the start command `npm start`. Without this the
      deployed server will not start, because it now runs the built copy in `dist`.
      The build also needs the dev dependencies (TypeScript and the `@types` packages), so the
      install step must not skip them.

**Commit:** `docs(server): finish TypeScript migration notes`

---

## After the migration

These were noticed while reading the code. They change behaviour, so they are **not** part of
the migration. Each should be its own small commit afterwards.

- **Overdue bills cannot be edited or marked as paid.** `validateBillsForm` and
  `validateSubscriptionsForm` reject past dates for both adding and editing. Only adding should
  be checked. The client edit forms need the matching change.
- An amount, cost or income of `0` is rejected as "required" by the server but allowed by the client.
- Wrong or misspelled messages: a missing billing cycle says "Cost is required"; budgets and
  subscriptions say "Can't fetch bills"; "Budgert not found"; editing a profile returns the
  user under the key `bill`.
- Error replies use `message` in some places and `error` in others.
- The server starts even when `JWT_SECRET` or `DATABASE_URL` is missing, and only fails later.
  A clear message at startup would be easier to understand.
- The server has no Prettier or ESLint. Add the client's settings once the migration is done.
- `npm ci` reported 9 known problems in the server's packages (2 critical). Not looked at yet.
- The client's types (`client/src/types/domain.ts`) should be compared with what the server
  really sends, for example amounts, which always arrive as text.
- The root `README.md` lists MySQL as the database, but the project uses Postgres.
- **`sql/database.sql` on this branch does not run.** `npm run import` stops with a syntax error
  (the `$ $` around the functions). The corrected version is already on `develop` and imports
  correctly, so bring it in when this branch is merged.
- There are no automated tests. The route check could become the first one.
