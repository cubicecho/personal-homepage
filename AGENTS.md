# personal-homepage

A self-hosted start page. Pages hold sections of items: links (tiles that open in a new tab, this tab, or framed
across the content area), frames (a service shown inline at a set height) and widgets (data the server fetches: API
values, a feed, the weather). Home is always first and can't be deleted. Pages are kept in a database: PGlite under
`DATA_DIR/pg` by default, or Postgres when `DATABASE_URL` is a postgres:// URL. They are served over GraphQL to a
React app built from the cubeui registry.

## Run

```
npm install
npm run dev                    # web on http://localhost:3000, API on :8787
npm run check && npm test
npm run build && npm start     # one process on PORT (default 3000) serving dist/
docker compose up -d --build   # the database in the homepage_data volume at /data
npm run db:generate            # after changing server/db/schema.ts; commit drizzle/ (migrations run on boot)
npm run sso:reset              # forget the paired sign-in provider, when nobody can sign in
```

## Layout

- `server/core/`: config getters (`DATA_DIR`, `DATABASE_URL`, `DB_CONNECT_TIMEOUT_MS`, `PORT`, `TRUST_PROXY`, the sign-in
  variables,
  `WEATHER_API_URL`), the `defaults.ts` groups (`PAGE_LIMIT_DEFAULTS` is also served as `Query.pageLimits`), coded
  errors and preflight.
- `server/auth/`: sign-in and who may do what.
  - `better-auth.ts` (`createAuth`), `auth-host.ts` (rebuilt when a provider is paired), `endpoints.ts`
    (better-auth's endpoints as GraphQL), `resolvers.ts` (`access`, `authConfig`).
  - `access.ts`: the viewer, `requireView`/`requireEdit`, and `visiblePages` for `visibleTo`.
  - `forward-auth.ts`: trusted proxies and their `Remote-*` identities. `groups.ts`: the OIDC groups claim.
  - `icon-links.ts`: signed favicon addresses. `rate-limit.ts`, `throttle.ts`, `admin.ts`.
- `server/sso/`: pairing with a provider by setup URL (`pairing.ts`, RFC 7591/7592), where the provider comes from
  (`settings.ts`), and `ssoSetup`/`pairSso`/`updateSsoAppUrl`/`unpairSso` (`resolvers.ts`). `reset-cli.ts` is
  `npm run sso:reset`. `server/http/sso.ts` is the two OIDC legs.
- `server/db/`:
  - `client.ts`: opens PGlite or Postgres, each with its own migrator and close.
  - `schema.ts`: the tables, pages and sign-in both. Migrations are generated into `drizzle/` and committed.
  - `lock.ts`: one server per PGlite folder.
  - `wait.ts`: retries the first Postgres connection.
- `server/pages/`:
  - `page.ts`: the model and the `PageStore` interface.
  - `page-input.ts`: zod validation of API input, run before the store.
  - `page-edits.ts`: the rules for changing a page, as pure functions.
  - `db-page-store.ts`: the store.
  - `widget.ts`, `widget-input.ts`, `widget-storage.ts`: the widget model, its API validation, and how its
    settings are stored in `items.widget` (`stored-words.ts` spells vocabulary words there).
  - `slug.ts`: slugs and ids.
- `server/site/site-settings.ts`: the site-wide settings in `site_settings`: the Columns setting
  (`siteLayout`/`setLayoutColumns`) and the launcher's search engines (`setSearchEngines`; no UI yet).
- `server/status/status-checker.ts`: item status checks (HEAD then GET, cached per URL).
- `server/frames/frame-check.ts`: whether a site may be framed (`X-Frame-Options`, `frame-ancestors`).
- `server/icons/`: icon references to URLs and icon search (`icon-service.ts`, over the dashboard-icons and
  selfh.st listings in `catalogues.ts`), favicons fetched by the server (`favicons.ts`, served by `http.ts`), the
  exact-name catalogue match for discovered apps (`icon-match.ts`), and capped fetching (`fetching.ts`).
- `server/widgets/`: fetching widget data.
  - `widget-service.ts`: the cache (per page, item and settings hash), shared in-flight fetches and stale-on-error.
  - `api.ts`, `rss.ts`, `weather.ts`: the fetchers.
  - `secrets.ts`: fills in `${env:HOMEPAGE_*}` / `${file:…}` and scrubs them back out of everything a fetch returns.
- `server/discovery/`: finding apps on the network to suggest.
  - `candidate.ts`: what a source reports, and the `DiscoverySource` contract.
  - `mdns.ts`, `dockhand.ts`, `docker-socket.ts`: the sources; `container-apps.ts` maps a container (and its
    Homepage labels) to an app for both container sources.
  - `describe.ts`: an address's page and web manifest → name, description, icon. Also "Fill in".
  - `store.ts`: the `discovered_apps` rows. `service.ts`: scans, describes and records, one scan at a time.
  - `setup.ts`: which sources the environment sets up.
- `server/graphql/`: the SDL (`type-defs.ts`), resolvers (`schema.ts`), the discovery part (`discovery.ts`),
  operation limits and the logger. `write-schema.ts` prints `schema.graphql`.
- `server/http/`: `createApp(deps)`, health, shutdown and the two OIDC legs (`sso.ts`). `server/index.ts` only boots.
- `web/src/components/` and `web/src/lib/`: vendored cubeui and shadcn code, including `lib/frame-focus-guard.ts`.
  Don't edit them; reinstall with `npx shadcn@latest add @cubeui/<item>`.
- `web/src/core/`: the typed GraphQL helper (`gql.ts`), the query client, and the glyph and app icon maps.
- `web/src/routes/`: TanStack file routes: `/`, `/pages/$slug`, `/pages/$slug/apps/$itemId`, `/add` (the
  bookmarklet's landing), `/login`, `/auth/sso`, `/settings` (General: Columns, sign-in), `/settings/discovery`
  and `/settings/bookmarklet`. The tree is generated by `npm run codegen`.
- `web/src/shell/`: edit mode (`edit-mode.tsx`, its stored state in `edit-mode-state.ts`, Ctrl/⌘+Shift+E), the
  keyboard shortcuts dialog (`shortcuts-dialog.tsx`, Ctrl/⌘+/), the sidebar fold (`use-sidebar-fold.ts`,
  Ctrl/⌘+B) and the folded theme menu.
- The app's features:
  - `web/src/pages/`: the page view, item cards, menus, dialogs (add, edit, Move…) and `use-pages.ts`, the one
    `['pages']` query that every mutation writes its answer back into.
  - `web/src/sections/`: sections, their fold state per browser, their menus, and the grid: the site's Columns
    setting (`use-site-layout.ts`, `layout-settings.tsx`) and the columns a section has room for
    (`use-section-columns.ts`).
  - `web/src/search/`: the launcher (Ctrl/⌘+K), its query parsing, and `hotkeys.ts`, the one place every
    shortcut's chord lives (listening is cubeui's `useHotkey`).
  - `web/src/status/`: status marks and polling.
  - `web/src/frames/`: the framing warning.
  - `web/src/widgets/`: the card, its per-type views, `useWidgetData` and the editor.
  - `web/src/auth/`: the stored session, `useAccess`/`useCanEdit`, the sign-in settings and account cards,
    the open-instance notice, the groups the Who can see it field suggests, and `return-to.ts`, the page to come
    back to after signing in.
  - `web/src/bookmarklet/`: the bookmarklet's code and its Settings section (`bookmarklet-view.tsx`), and
    `add-link.ts`, which reads what it sends to `/add`.
  - `web/src/discovery/`: Settings' Discovered apps section, the add-to-page dialog, and the item dialog's
    Discovered app / Enter manually choice, Fill in button and linked-app note.
- `tests/`: mirrors `server/`. `tests/db.ts` opens one in-memory PGlite per file with the real migrations.

## Rules specific to this repo

- **Every keyboard shortcut holds Ctrl or ⌘.** No bare-key shortcuts. Define a new one as a `Chord` (`mod+…`) in
  `web/src/search/hotkeys.ts`, listen with cubeui's `useHotkey` (it stays quiet while typing and behind a dialog
  or menu), draw its keys with `chordKeys` and `Kbd`, and list it in the shortcuts dialog.
- **Editing controls show only in edit mode.** A new ⋯, Add or move control reads `useIsEditing()`, not
  `useCanEdit()`; `useCanEdit()` is for whether someone may switch edit mode on at all.

- **Nothing above the store touches the database.** Resolvers and the web app use only `page.ts` types.
- **Every write is one transaction behind one advisory lock** (`exclusive` in `db-page-store.ts`), and rewrites the
  page's sections and items whole. Page-changing rules belong in `page-edits.ts`, not in the store.
- **Item URLs are http(s) only,** checked in `page-input.ts`. Frames load in this
  origin's page. Only a WIDGET may have no URL (`Item.url` is nullable for that); links and frames always have one.
- **A widget's secrets never leave the fetch.**
  - References are stored and served as written.
  - Values are resolved in `server/widgets/secrets.ts` at fetch time, and every string a fetch returns (values, raw
    JSON, errors) passes through its `redact`.
  - A new fetcher must take its strings through the same resolver.
  - `tests/widgets` and `tests/http/widgets.test.ts` hold this.
- **Widgets fetch on view, never in the background.** Discovery is the one thing that runs on a timer
  (`DISCOVERY_DEFAULTS.pollMinutes`), started after listen and stopped first on shutdown.
- **Discovered apps are suggestions.** Nothing found is ever put on a page by the server. An address that came
  from the network is only fetched when it resolves to a private address (`describe.ts`). Every discovery field
  is editors-only (`requireEdit`), since the list maps the network. A discovered app's server-fetched favicon
  is served at `/icons/discovered/<id>` behind the same signed links as an item's.
- **`Item.discoveredId` is replaced like every other field**: an `ItemInput` without it unlinks the item.
- **Who may do what is decided once per request, in `server/auth/access.ts`.** Every mutation in
  `graphql/schema.ts` goes through `editorsOnly`; every read of a page goes through `loadPage` or
  `visiblePages`, which drop what the viewer's groups may not see. A new resolver or route that
  reads pages must do the same: hidden things are absent, never FORBIDDEN, so their existence doesn't leak.
- **An instance with no sign-in set up stays open** (`AuthMode.OPEN`): anyone may do anything. Never lock
  an upgraded instance; say so in the UI instead.
- **`Remote-*` headers are believed only from `FORWARD_AUTH_TRUSTED_PROXIES`**, checked against the socket's
  address, never X-Forwarded-For (`auth/forward-auth.ts`).
- **Sign-in follows the cubicecho_backend `sso.md` pattern:** better-auth on the database, its endpoints as
  GraphQL, the two OIDC legs in `http/sso.ts`, the pairing in `sso/`, `AuthHost` rebuilt on (un)pairing.
- **Every sign-in address comes from `authHost.urls()`** (`siteUrls` in `core/config.ts`: `APP_URL`, else the
  address pairing recorded from the browser, else localhost). Don't build one from the environment directly: a
  pairing made without `APP_URL` would register or redirect to localhost.
- **Widths are clamped where they're drawn, never stored clamped.** `Item.columnSpan` (1 up to
  `LAYOUT_DEFAULTS.maxColumns`) and `fullWidth` are kept as set; the section grid draws an item no wider than the
  Columns setting and the room it has, so lowering Columns never rewrites items.
- **Moves keep the whole item.** `moveItem` and `moveItemToPage` move rows as they are, so a new `items` column
  travels without changes; the store's contract test checks every field survives a move between pages.
- **Overlays over frames are cubeui's job.** cubeui's menu, select, popover and dialogs keep focus from a framed
  app that grabs it (`lib/frame-focus-guard.ts`). Don't add an app-level workaround; fix it in cubeui and
  reinstall.
- **No Storybook stories yet.** The UI was checked with scripted headless runs.
