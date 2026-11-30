# SaadRent frontend release audit — 30 November 2026

Repository: https://github.com/saadshr/carrental-frontend — branch `main`.

## Verified scope

Reviewed the redesign changes, shared components, all product pages, API services, routing, authentication, responsive CSS, assets, package changes and tests. The remote README commits through `2fdc057` were preserved by fast-forwarding before the release commit. No unrelated working changes were discarded.

The audit fixed two reproducible edge cases without changing the design: a malformed escaped vehicle-image URL could throw, and an expired JWT during booking discarded the return route. Invalid image escapes now fall back safely; session expiration preserves a validated internal return URL and booking dates.

## Checks

- `npm run build`: passed, no application compilation/lint failures.
- `CI=true npm test -- --watchAll=false`: 5 tests passed.
- `npm run test:e2e`: all 4 groups passed together in isolated Chrome, including navigation, filters/sorting, empty/error recovery, invalid credentials, registration, expired-token recovery, real booking/cancellation, profile/history, authorization, admin vehicle CRUD and confirmation.
- Responsive checks: 390 × 844 across eight routes; 768 × 1024 and 1280 × 1024 across home/catalog/detail/login; 1488 × 1056 desktop screenshots. No document overflow in tested routes.
- Rendered screenshots were inspected. This release keeps the established white/charcoal/red visual direction; it does not redesign the interface again.
- Playwright MCP was attempted, including close/retry, but reported an existing locked browser profile. The isolated Playwright runner supplied actual rendered-browser verification without terminating an unrelated browser.
- `git diff --check` and staged-file secret/artifact checks are release gates. Real environment values, tokens, databases, dependencies, build output, reference PNGs and QA screenshots are excluded. Required JPEG assets remain versioned.

## Safe integration testing

`npm run test:e2e` launches its own frontend on port 3011 and sibling Laravel API on port 8011. It creates a new SQLite file in a runner-created temporary directory, generates random JWT/application keys and a random test administrator password, and removes its processes/database afterward. Occupied ports cause refusal rather than reuse of an existing app. The backend fixture independently rejects non-testing, non-SQLite and nonempty/non-disposable databases. Existing local applications and databases are not used by the suite.

PHP, Chrome, frontend dependencies and backend Composer dependencies are required. The backend defaults to sibling `../carrental-backend`; set `SAADRENT_BACKEND_DIR` for another checkout. Individual Playwright selections can be passed through `npm run test:e2e -- --grep <pattern>`.

## Changed files

- `src/App.js`, `src/index.css` and the home, catalog, detail, login, registration, client dashboard, history and admin page modules.
- Shared `AuthPage`, `CarCard`, `FleetTable`, `Navbar`, `ReservationForm`, `ReservationRow`, `SearchForm` and `UI` components.
- API/auth/car/reservation services, new `vehicleMedia` helper and unit regression tests.
- Eight production JPEG assets, SVG favicon, HTML metadata and web manifest.
- `scripts/e2e.cjs`, `playwright.config.js`, two browser specs, package manifests, `.gitignore`, safe `.env.example`, redesign/design documentation and this report.

The GitHub release commit provides the exact per-file diff; generated QA PNGs are intentionally not part of that commit.

## Remaining limitations

The local MySQL server responded, but PHP's configured available credentials were rejected (SQLSTATE 1045). The XAMPP client also lacked the server authentication plugin. MySQL schema/reservation operations and concurrent MySQL locking remain unverified. No existing MySQL data was reset, deleted or overwritten. SQLite API and cross-repository browser integration passed.

The existing schema supports one image per vehicle, current status availability and read-only profile information. Demo model illustrations are labeled, and custom API vehicle photos remain authoritative. Production API URL/CORS origins must be configured for the deployment domain. Existing CRA/Browserslist deprecation notices do not prevent the verified build.
