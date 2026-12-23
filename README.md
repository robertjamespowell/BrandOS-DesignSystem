# BrandOS Design System

[Explore the interactive guide](https://brandos-interface.classyauk32.chatgpt.site/)

GO Design Lab’s interface library for BrandOS includes typography, light and dark themes, controls, panels, responsive layouts and motion.

![BrandOS light theme reference](BrandOS-light.svg)

Open **index.html** for the interactive design guide. It works offline. Use ⌘ K or Ctrl K to search. Use the moon or sun to change theme.

## For designers

- **BrandOS-light.svg** and **BrandOS-dark.svg** are editable vector reference sheets. Groups are named and the type is live. They are static examples, with no component bindings.
- **icons/** contains the 33 individual BrandOS drawings. Each uses a 24-unit grid, a 1.5-unit stroke and the current text colour. Render at 18 px in the rail or 14 px inside compact actions.
- Use Unica 77 LL Regular for the interface and Unica 77 Mono LL Regular for badges. Use an existing licensed installation. Fonts are excluded from this kit. The guide has system fallbacks.
- Keep client colours, type and imagery inside the specimen. Use BrandOS controls and captions around it.

## For developers

Open **example.html** next to **brandos.css** and **brandos.js**. No build or package installation is required. Apply `.os-ui` to the root of the interface and toggle `.dark` on the html element. The stylesheet declares global theme variables. Use the original helpers inside an existing BrandOS project to avoid duplicate styles.

**tokens.json** records the two palettes, aliases, type metrics, viewport ranges and default CSS values. Prefix property keys with `--os-`. The styles change the active widths and margins at 640, 1024 and 1920 px. The extensions group gives names to control and motion values that the original also uses.

Use **View code** in the guide to copy HTML. The small script handles pressed states, exclusive groups and switches. It emits an `os-change` event with the value and selected state. Connect application actions, storage, routing, clipboard, downloads and search to your own handlers. The separate guide demonstrates these actions locally. Demo attributes have no external effect.
