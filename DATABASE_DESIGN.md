# Database design

## Current state

The current PWA stores its offline work in browser-local storage and has optional Supabase Auth. There is no connected relational content service in this increment. The SQL migration is a reviewed starting schema; it has not been applied to a live Supabase project and the application does not yet read/write these tables.

## Design principles

- Stable UUID keys and normalized source, publication, article, topic and question records.
- Content carries version, status, source, rights and verification metadata.
- Public/guest clients can read only published educational material.
- Privileged content mutations require a server-controlled `samudra_content_admin` role; never trust a client-supplied role.
- Personal notes, bookmarks and attempts are owner-scoped and not required for offline use.
- Large model artifacts and publication files are object storage/offline packs, not database rows.

## Entities in migration

`samudra_roles`, `maritime_sources`, `maritime_categories`, `maritime_articles`, `maritime_article_sections`, `maritime_questions`, `maritime_question_options`, `maritime_question_attempts`, `maritime_bookmarks`.

## Next schema increment

Add edition/section hierarchy, question sources and reviewer provenance, exam blueprints, numerical-answer tolerances, descriptive rubrics, article diagrams/assets, amendments/supersession, notes, offline-pack manifests, review history and sync conflict records. Add full-text indexes and search RPC after expected corpus size and hosting plan are known.

## Migration use

Review the SQL with the project owner, apply first to a non-production Supabase project, verify RLS with anonymous/user/admin roles, then add application data adapters. No live migration has been run by this change.
