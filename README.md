# Identity Discontinuity

**An interactive visual essay on 230 years of racial and ethnic classification in the U.S. Census.**

▶ **View the work:** <https://hhc9106.github.io/identity-discontinuity-web/>

*What happens when the ways we identify ourselves do not fit the identities institutions assign to us?*

Identity Discontinuity began with a question about the gap between how people identify themselves and the identities institutions assign to them. The work started as a 2025 data installation by dot fill/na, which traced the Census's changing racial categories through physical threads and projected animation. In 2026 it was rebuilt as an interactive visual essay that brings archival photographs, Census documents and historical records into the original visualization.

The network links the category labels the Census has used (top) to the census years in which they appear (bottom), from 1790 to 2020. The lines trace changes in how the Census classified people. They do not represent individuals' identities or the movement of populations. The branches beyond 2020 are imagined, not a Census record.

## The essay

| | Chapter | Question |
| --- | --- | --- |
| 01 | Nationality vs Color | Why are Asian categories based on places of origin, while Black categories are based on ancestry? |
| 02 | Origin vs Descent | Why do invisible borders determine identity? Is it possible to disentangle culture and heritage from ethnicity and race? |
| 03 | Beyond the Border | Why does the U.S. Census count people beyond its states? |
| 04 | Undefined | What is identity when it is defined by a box built of absence? |

Each chapter pairs the network with archival evidence: Census forms and enumerator instructions, a 1936 photograph by Dorothea Lange, the records of Wong Kim Ark, the 1897 Hawaiian petitions against annexation, Queen Liliʻuokalani's 1898 protest, and 1997 congressional testimony. After the guided reading, visitors can explore the full network freely.

The work can be watched with full motion or in a reduced-motion version, and it adapts to phones (best viewed in landscape).

## Sources and image rights

Every evidence frame links to its original source, and the site's **Sources & Method** panel describes how the network was adapted. Archival images come from the U.S. Census Bureau, the National Archives (including DocsTeach) and the Library of Congress. Credits and the rights basis for each image appear in the work itself and are recorded in [`src/data/archiveAssets.ts`](src/data/archiveAssets.ts) and [`ARCHIVE_PERMISSIONS.md`](ARCHIVE_PERMISSIONS.md).

Archival material is presented as historical evidence. It is not used to assign anyone pictured or named to a Census category.

## Credits

**2026 visual essay:** HaoChe Hung

**2025 installation (dot fill/na):** Varisa Tanti, HaoChe Hung & HaoLun Hung
- Varisa Tanti: research and concept development
- HaoLun Hung: original p5.js prototype

## Running locally

Built with [Svelte](https://svelte.dev/) and [Vite](https://vite.dev/). Requires Node 22 (see `.nvmrc`).

```sh
npm ci
npm run dev      # http://127.0.0.1:5173/identity-discontinuity-web/
npm run check    # type check
npm run build    # production build in dist/
```

The site is published to GitHub Pages from the `main` branch.

## License

The source code is released under the [MIT License](LICENSE). The license does not cover the archival images in `public/archives/`, which keep the terms stated by their holding institutions (see above). The Source Serif 4 typeface is used under the [SIL Open Font License](public/licenses/SourceSerif4-OFL.md).
