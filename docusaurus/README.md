# Organized Week — Documentation Site (Docusaurus)

Docusaurus 3 site for the Organized Week documentation set (OW-INDEX + OW-DOC-01 to OW-DOC-07).

## Run

```bash
npm install
npm start          # dev server at http://localhost:3000
npm run build      # static site in ./build
npm run serve      # preview the production build
```

Requires Node.js 20 or newer.

## Structure

- `docs/` — the eight Markdown files, each with Docusaurus front matter (id, title, sidebar label and position). OW-INDEX is the home page (`slug: /`). Document text is unchanged.
- `sidebars.js` — sidebar: Master Index + seven lifecycle phases.
- `docusaurus.config.js` — docs-only mode (docs served at `/`), local search, broken-link check enabled.
- `src/remark/html-to-text.js` — shows placeholders like `<env>`, `<module>` and `<script>` as text instead of parsing them as HTML.

## Before deploying

Set `url`, `baseUrl`, `organizationName` and `projectName` in `docusaurus.config.js`.
If the site lives under a sub-path (for example GitHub Pages), set `baseUrl` to `'/<repo-name>/'`.

## Notes

- `.md` files are parsed as plain CommonMark (`markdown.format: 'detect'`), so `{...}` and `<...>` in the text never break the MDX compiler.
- `package.json` pins `webpack` to 5.101.3 through `overrides` (newer webpack versions are rejected by the progress plugin used by Docusaurus 3.9).
- Cross-document links are relative (`OW-DOC-02-PHASE-02-REQUIREMENTS.md`) and are checked at build time.
