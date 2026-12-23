# Interface Design System

[Interactive guide](https://brandos-interface.classyauk32.chatgpt.site/) · [For agents](https://brandos-interface.classyauk32.chatgpt.site/#agents) · [Instructions](AGENTS.md) · [Generative tool](https://brandos-interface.classyauk32.chatgpt.site/tool.html)

A shared foundation for tools and applications from GO Design Lab. The interface uses six text roles, a single weight, two neutral palettes and a common set of controls. Artwork can have its own style.

## Start a project

Read [AGENTS.md](AGENTS.md) before generating a screen. Keep the rules with the project. Use [example.html](example.html) for a simple screen or [tool.html](tool.html) for an editor with live controls, reset and SVG export. Both run locally alongside [brandos.css](brandos.css) and [brandos.js](brandos.js). The original filenames and URLs remain stable for existing projects.

Use [tokens.json](tokens.json) for measurements. Reuse the [33 vector icons](icons/) and the editable [light](BrandOS-light.svg) and [dark](BrandOS-dark.svg) sheets. Unica 77 LL and its Mono companion require a local licensed installation. Fonts are excluded. Other devices use system fallbacks.

![Light reference sheet](BrandOS-light.svg)

## Verify new screens

Load [audit.js](audit.js) in development. After the page settles, run the following in a browser test for each view and theme.

```js
await document.fonts.ready
const issues = auditInterface()
if (issues.length) throw Error(issues.join('\n'))
```

The audit checks rendered text against the expected role. It cannot verify the installed font, correct meaning of a chosen role, content drawn into a canvas, or text outside the checked DOM. Review the screen at actual size. See [the review](REVIEW.md).

## Maintain the library

Edit the shared files and guide/ sources. Node 22 or later builds a single offline index.html from those sources. No private workspace is required. Run these commands from the repository root. The browser test uses Playwright and installed Chrome.

```sh
npm install --no-save --package-lock=false playwright
node scripts/build.mjs
node scripts/check.mjs
node scripts/browser.mjs
git config --local core.hooksPath .githooks
```

The optional Git hook repeats the checks before a local push. Configure it once per checkout. It cannot block direct GitHub edits. Commit the generated index.html together with its inputs.

## Publication

GitHub main is the source for the public guide. The GPT Site reads the generated index.html on requests, subject to caching. The same file supplies the styles, controls, audit, instructions, tokens and examples served at their individual paths. Edits to source files take effect when the rebuilt guide reaches main. Site edits do not write back to GitHub. No separate publishing credentials belong in this repository.

The hosting adapter is in [hosting/worker.mjs](hosting/worker.mjs). It only reads this repository’s public guide. If GitHub is unavailable the Site can serve the copy bundled at deployment. Changes to the adapter or its fallback require a Sites deployment. Keep the current repository name and ownership or update the hosting adapter before moving it.
