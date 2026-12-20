// @ts-check

import { createRequire } from "node:module";
import htmlToText from "./src/remark/html-to-text.js";
import { themes as prismThemes } from "prism-react-renderer";

const require = createRequire(import.meta.url);
/** @type {import('@docusaurus/types').Config} */
const config = {
  title: "Organized Week",
  tagline:
    "Project documentation — seven lifecycle phases, from planning to maintenance",
  favicon: "img/favicon.svg",

  url: "https://spirit999ss.github.io",
  baseUrl: "/organized-week/",
  organizationName: "spirit999ss",
  projectName: "organized-week",
  onBrokenLinks: "throw",

  // The docs are plain CommonMark. 'detect' parses .md files as CommonMark (not MDX),
  // so characters such as <id>, {goalId} or <domain> in the text never break the build.
  markdown: {
    format: "detect",
    hooks: { onBrokenMarkdownLinks: "throw" },
  },

  i18n: { defaultLocale: "en", locales: ["en"] },

  presets: [
    [
      "classic",
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          path: "../docs",
          routeBasePath: "/",
          sidebarPath: "./sidebars.js",
          showLastUpdateTime: false,
          remarkPlugins: [htmlToText],
        },
        blog: false,
        theme: { customCss: "./src/css/custom.css" },
      }),
    ],
  ],

  themes: [
    [
      require.resolve("@easyops-cn/docusaurus-search-local"),
      {
        docsDir: "../docs",
        hashed: true,
        docsRouteBasePath: "/",
        indexBlog: false,
        highlightSearchTermsOnTargetPage: true,
        searchResultLimits: 12,
      },
    ],
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: { defaultMode: "light", respectPrefersColorScheme: true },
      navbar: {
        title: "Organized Week",
        logo: { alt: "Organized Week", src: "img/logo.svg" },
        items: [
          {
            to: "/",
            label: "Master Index",
            position: "left",
            activeBaseRegex: "^/$",
          },
          {
            to: "/OW-DOC-01",
            label: "Phases",
            position: "left",
            activeBaseRegex: "^/OW-DOC-",
          },
        ],
      },
      docs: { sidebar: { hideable: true, autoCollapseCategories: false } },
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 4 },
      footer: {
        style: "dark",
        links: [
          {
            title: "Lifecycle",
            items: [
              { label: "01 Planning", to: "/OW-DOC-01" },
              { label: "02 Requirements Analysis", to: "/OW-DOC-02" },
              { label: "03 System Design", to: "/OW-DOC-03" },
              { label: "04 Development", to: "/OW-DOC-04" },
            ],
          },
          {
            title: "Delivery",
            items: [
              { label: "05 Testing", to: "/OW-DOC-05" },
              { label: "06 Deployment", to: "/OW-DOC-06" },
              { label: "07 Maintenance", to: "/OW-DOC-07" },
            ],
          },
        ],
        copyright:
          "Organized Week — documentation set v1.0 (APPROVED, 2026-12-17)",
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
        additionalLanguages: ["bash", "json", "sql", "yaml", "typescript"],
      },
    }),
};

export default config;
