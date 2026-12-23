# Can an agent build with this system?

The original guide documented the look of BrandOS. It left enough choices open for two agents to produce different interfaces. This release sets a baseline for reuse.

| Finding | Change | How to check |
| --- | --- | --- |
| Twelve and thirteen pixel code styles sat outside the scale. A mobile clamp generated intermediate sizes. | Code uses the caption face and size. Compact headers step to existing classes. | Inspect the computed styles in both themes. |
| The guide, downloads and style definitions were separate copies. | A reproducible build embeds public files and drawings from the same checkout. | The source check compares a fresh build with the committed guide. |
| There was no explicit contract for new projects. | AGENTS.md maps intent to components, dimensions and text roles. | Start from the settings page or the Orbit editor. |
| A page could look plausible with incorrect styles. | audit.js checks visible text and the browser suite injects seven deliberate mistakes. | A modified size, weight, family, tracking, leading, style or case should fail. |
| The shared stylesheet added a selection underline that the original BrandOS sheets never specified. The type audit passed it, and the guide skipped Orbit’s embedded document. | Restored the original fill and label treatment. The audit now checks the segmented group, common control dimensions and decoration, including in the embedded preview. | Compare Light and Dark against the Segment group in both vector sheets. The browser suite injects the old underline and other visual errors and requires detection. |

## Open design decision

[Dial studies](https://brandos-interface.classyauk32.chatgpt.site/#dials) compares Arc, Index, Disc, Line, Ruler and Fill with the same Orbit parameters. The standalone editor retains its existing native range controls. Choose a design before adding it to the shared library. Verify drag, keyboard and touch behaviour and compare both themes before reuse.

## Decisions still requiring judgement

Keep client artwork separate from interface text. A new component must justify its role, include keyboard and narrow-screen behaviour, and work in both themes. Keep specialised controls out of the shared library until a real task calls for them.

The library has no bundled type licence. A text audit can verify the requested font stack while the browser displays a fallback. Check actual fonts when approving a design. The text audit does not establish accessibility, visual quality or complete coverage of future applications.
