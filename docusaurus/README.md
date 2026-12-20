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

- `../docs/` — the repository's canonical source for all eight Markdown documents. Docusaurus reads these files directly; their front matter sets site IDs, routes and sidebar labels. Do not keep a second copy under `docusaurus/docs/`.
- `sidebars.js` — sidebar: Master Index + seven lifecycle phases.
- `docusaurus.config.js` — points the docs plugin at `../docs`; docs are served at `/`, with local search and broken-link checks enabled.
- `src/remark/html-to-text.js` — shows placeholders like `<env>`, `<module>` and `<script>` as text instead of parsing them as HTML.

## Before deploying

Set `url`, `baseUrl`, `organizationName` and `projectName` in `docusaurus.config.js`.
If the site lives under a sub-path (for example GitHub Pages), set `baseUrl` to `'/<repo-name>/'`.

## Notes

- `.md` files are parsed as plain CommonMark (`markdown.format: 'detect'`), so `{...}` and `<...>` in the text never break the MDX compiler.
- `package.json` pins `webpack` to 5.101.3 through `overrides` (newer webpack versions are rejected by the progress plugin used by Docusaurus 3.9).
- Cross-document links are relative (`OW-DOC-02-PHASE-02-REQUIREMENTS.md`) and are checked at build time.
