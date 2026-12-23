# Interface Design System

Build the interface with this system. It applies to tools, editors, dashboards and product screens. The artwork or document a user creates may have its own visual language.

## Before writing UI

1. Read this file, tokens.json and brandos.css. Inspect example.html for a settings page or tool.html for a generative tool. If working elsewhere, copy the stylesheet, brandos.js, audit.js, tokens and these instructions into that project. Merge instructions with existing project rules.
2. Identify the main task, primary action and content that needs the most space. List the existing components and text roles you will use. Reuse the smallest suitable set.
3. Put os-ui on the interface root. Load the shared CSS unchanged. Use brandos.js for switches, chips and segmented choices. Scope custom CSS to layout. Never redefine --os-* in a consumer.

## Typography is closed

Use the complete class, including leading and tracking. All weights are 400. Unica 77 LL Regular is the interface face. Use the supplied fallback stack when it is unavailable. Never substitute a new font, synthesize bold or italic, shrink text to fit, use arbitrary utility sizes or interpolate sizes across breakpoints.

| Purpose | Class | Size | Line height | Tracking |
| --- | --- | --- | --- | --- |
| Document title | os-h1 | 52 px | 120% | −0.025 em |
| Lead or compact document title | os-h2 | 36 px | 120% | −0.015 em |
| Section or tool title | os-h3 | 22 px | 120% | −0.01 em |
| Reading text | os-body | 18 px | 140% | Normal |
| Labels, values, navigation and help | os-caption | 15 px | 140% | Normal |
| Short status or metadata | os-badge | 12 px | 120% | 1 px |

Only badges use Unica 77 Mono LL, uppercase. Code uses the caption style and keeps its case. Use semantic HTML with an explicit role class. Mobile may step a page title and lead down one role together. Prefer wrapping or stacking. Keep the same size in both themes. Controls own their internal alignment. Never add typography to their labels.

## Compose the screen

- For a generative tool, give the output the largest region. Group related controls in a single inspector. Keep labels and live values visible, use sensible ranges, expose reset and make export match the preview. Stack controls and output when space is tight. Never require hover.
- For reading, pair a title with a short introduction and then content. For repeated records use os-table with clear column headings. Do not turn each sentence into a card.
- Use os-btn with os-solid for one primary action per task, outline for alternatives and os-ghost for low priority. Use os-segment for exclusive choices and os-switch for an independent binary setting. Use native labelled inputs. Preserve focus, selected, disabled, empty, loading, error and success behaviour where applicable. Never ship demonstration actions.
- Use the numbered greys through variables. One is the page, two is hover, three is selected or recessed, four is decorative, five is supporting text, six is primary text. Use five or six for essential marks and readable labels. Never rely on a faint border or colour alone for state.
- Use a 4 px heading gap, 8 px control gap, 16 px grid gap, 20 px paragraph gap and 32 px intro gap. Use 48 px between guide sections and 32 px on small screens. Insets are 16, 24, 32 or 48 px. Corners are 4 px for controls, 8 px for panels and 16 px for sheets. Preserve built-in component exceptions.
- Reuse icons/ at 18 px in 32 px actions or 14 px in compact 24 px actions. Give icon buttons accessible names. Use the shared 200 ms transition and respect reduced motion. No decorative movement, glow, gradients, shadows, ornamental cards or unrelated metrics in the UI.
- Mark only the actual creative output with data-artwork. This exception permits custom type, colour and motion inside the work. Never include its toolbar, captions, settings or export controls in that boundary.

## Match the reference before shipping

The original BrandOS light and dark reference sheets and documented component states are the visual baseline. A rule appearing in a stylesheet by itself does not approve a design change. Compare the rendered control with the reference at actual size. If they disagree, report and resolve the mismatch at its source. Do not patch individual screens.

- Inventory the controls and their matching examples. Use the complete shared component unchanged. Keep local CSS to layout. No extra indicators, underlines, shadows, strokes, custom fills or generated decoration.
- For os-segment, use a labelled radiogroup with radio buttons. Exactly one has aria-checked="true" and tabindex="0". Set the others to tabindex="-1". Use the shared script for arrow keys and selection. Selected uses fill three with text six. Idle uses a transparent background with text five. Each option has 4 px corners and no border. Keep the shared keyboard focus outline. With increased contrast, use the shared inverse selection. Never underline the active option.
- Check idle, hover, selected, disabled and keyboard focus wherever applicable, in both themes. Include embedded previews and exports in the review. Wait for transitions to finish before checking colours. Fix mismatches before delivery and add a test that fails on the original defect.
- Keep explorations separate until the owner selects a direction. Do not ship unused variants. Keep the overview to foundations and links. Present each component once, in context, with code and extended notes collapsed. No decorative examples or repeated instructions.

## Numeric controls

Use the [Fill slider](https://brandos-interface.classyauk32.chatgpt.site/#controls/fill) for numeric adjustments. Use one labelled native range with class os-fill, its current value and units. See tool.html. The shared control has a 32 px track, 4 px corners and a solid fill. No knobs or extra ticks. Use syncFills(root) after inserting ranges or changing values in code. Preserve keyboard and touch input. Keep the audio timeline inside os-listen.

## Media controls

Use the [working examples](https://brandos-interface.classyauk32.chatgpt.site/#controls/media) for editorial screens. Load brandos.js with defer and put these controls on a dark surface within os-ui. Keep the system caption style, 32 px actions, 8 px inner corners and 12 px outer navigation and player corners. Keep the translucent treatment local to media controls.

- Use os-top-nav for grouped destinations. Include real links, a current section and a compact menu. Check hover, keyboard and touch. Keep the primary action reachable on phones.
- Use os-listen for a recording with a matching transcript. Keep one player across empty, active, playing and docked states. Preserve time and speed while scrolling. Never start sound on page load.
- Use os-slideshow for a sequence of related works. Provide descriptive alternatives. Show one item at a time. Let the reader advance with buttons, keys or a swipe. Never autoplay.

## Before delivery

Load audit.js during development. After fonts load, run auditInterface() in the page and fail the test on any returned issue. Check every view, including menus, in light and dark at 390, 768 and 1440 px. Also inspect narrow windows, keyboard focus, contrast, wrapping and zoom. Test real actions, reset, export and failure paths. Report what was verified and any fallback fonts. The checks cover typography, common control geometry and decoration, plus segmented states. Compare screenshots too. Software cannot judge intent or visual hierarchy.

If something is missing, compose from existing parts first. For a genuinely new style, document why the current roles fail and propose a reusable addition for review. Never silently add a local exception or weaken a check to pass.

When maintaining this library, edit guide/ and the shared files. Run node scripts/build.mjs then node scripts/check.mjs. Commit the refreshed index.html alongside the source. Only push reviewed public work to main. The public site reads that file. Never include private references, credentials, client content or font binaries.
