# SaadRent design and architecture

## Audit

React 19 / Create React App, React Router 7, Tailwind 3 and Axios. Laravel 11 is a separate sibling repository. JWT tokens and user information are stored by the existing auth service. The API URL remains configurable through REACT_APP_API_URL. Laravel remains the authority for roles, availability, pricing and reservations.

The original home is a catalog grid without filters or a landing experience. Vehicle images fall back to unrelated cars. Detail and dashboard requests have incomplete error handling. Authentication loses booking context. Registration hides non-validation failures. The admin add action opens a form in an invisible tab. The only frontend test is the obsolete CRA starter test.

## Visual specification

Coordinated generated references: home, selection, catalog, details, account, admin, auth/mobile. These are design references, never rendered as application UI. Actual records, prices, statuses and user names replace illustrative reference data.

Color lock: white #ffffff background; charcoal #17191b text; muted #717475; racing red #e54736 primary; pale gray #f4f4f2 functional surfaces; #dedfdd rules. No gradients or image tints. Header uses a typographic SaadRent wordmark with red Rent. Photography is unwashed, in stable aspect-ratio frames.

Typography: system sans stack, 750–800 display weight, negative display tracking, 76–94px desktop home headline, 56–72px page headings, 32–48px section headings, 22–28px vehicle headings, 14–16px controls, 12–14px supporting text. Mobile headline 48px. Spacing scale 4/8/12/16/24/32/48/64/88px. Global content maximum 1440px with 32–48px desktop gutters. Responsive 24px/20px mobile gutters. Radius 6px; no decorative shadows.

Component families: quiet header with active underline and mobile disclosure; red primary and outlined secondary buttons; labeled inputs; editorial image listings; open KPI strips; bordered data tables; semantic status labels; inline error/loading/empty states; one pale booking panel; dark category band. Icons are consistent 24px outline SVGs with 1.7px strokes and round joins. Arrows are SVG, never text substitutes. Focus rings and reduced-motion support are shared.

Home order: header, split editorial hero, integrated search band, trust strip, selected actual vehicles, dark categories, footer. Categories link to a filtered catalog. Catalog uses a filter rail and open image listings; sorting stays client-side. Filters match the existing API fields: search, type, status, max_price. Availability means current status, not a date-range promise.

Allowed home opening copy: SaadRent; Accueil; Nos véhicules; Mon espace; Connexion; La route vous appartient.; Une citadine pour le quotidien. Un SUV pour l’évasion. Trouvez la voiture qui accompagne vos envies.; Catégorie; Budget / jour; Disponibilité; Trouver ma voiture; Prix en DH; Disponibilité en temps réel; Réservation en ligne; Notre sélection. Authenticated navigation may expose existing dashboard, reservation, admin and logout links.

Detail: breadcrumb, actual brand/model, large single real image, known specifications (category/seats/status/plate), description, daily price, date inputs, optional notes, live price summary, confirmation and success. Booking dates survive login via session storage. No invented fuel/transmission/gallery content.

Account: read-only profile from /me, live dashboard metrics and recent reservations; separate history with actual cancellation action. Admin: existing stats, fleet composition bars, reservation table, vehicle CRUD and confirmation, visible errors and mutation states. No invented growth figures.

## Intentional implementation constraints

Reference sample vehicles/prices are replaced by API data. The single-image database limits galleries to one image; missing/broken images are explicitly identified rather than replaced by a different vehicle. Seven original demonstration Wikimedia URLs receive locally generated, explicitly labeled model illustrations; new images supplied by an administrator stay authoritative. Hero photography is generated campaign imagery and is not a fleet record. Search availability is a status selector because the backend has no date availability endpoint. Mobile and authentication extend the same component system. MySQL schema, API routes and JWT remain unchanged. Final-audit backend fixes enforce validation, atomic writes and pending-only confirmation while preserving the booking workflow.

## Generation provenance

Built-in Image Gen used for seven coordinated UI references, one campaign photograph and seven model illustrations. Prompt family: premium French Moroccan SaadRent; pure white/charcoal/racing red; editorial automotive typography; open layouts; native controls; real endpoint fields; no invented metrics, gradients or hero eyebrows. Each reference explicitly briefs the named page/section; the campaign asset briefs a silver sedan at contemporary Moroccan architecture with palms and Casablanca scenery, no UI or overlay. Model-illustration prompt family: Toyota Corolla, Dacia Logan, Mercedes C-Class, Renault Clio, BMW X5, Hyundai Tucson and Audi A4, each as a single full car, front three-quarter view facing right, pale-gray seamless studio, soft shadow, authentic model proportions, no UI/text/plate text. These are illustrative renders, not images of an actual rental unit.
