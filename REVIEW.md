# Can an agent build with this system?

The original guide documented the look of BrandOS. It left enough choices open for two agents to produce different interfaces. This release sets a baseline for reuse.

| Finding | Change | How to check |
| --- | --- | --- |
| Twelve and thirteen pixel code styles sat outside the scale. A mobile clamp generated intermediate sizes. | Code uses the caption face and size. Compact headers step to existing classes. | Inspect the computed styles in both themes. |
| The guide, downloads and style definitions were separate copies. | A reproducible build embeds public files and drawings from the same checkout. | The source check compares a fresh build with the committed guide. |
| There was no explicit contract for new projects. | AGENTS.md maps intent to components, dimensions and text roles. | Start from the settings page or the Orbit editor. |
| A page could look plausible with incorrect styles. | audit.js checks visible text and the browser suite injects seven deliberate mistakes. | A modified size, weight, family, tracking, leading, style or case should fail. |
| Switch position and very pale fills made state difficult to see. | The switch now uses a clear edge and reversed fill. Segments have a selected underline. | Check both themes with keyboard focus. |

## Decisions still requiring judgement

Keep client artwork separate from interface text. A new component must justify its role, include keyboard and narrow-screen behaviour, and work in both themes. Keep specialised controls out of the shared library until a real task calls for them.

The library has no bundled type licence. A text audit can verify the requested font stack while the browser displays a fallback. Check actual fonts when approving a design. The text audit does not establish accessibility, visual quality or complete coverage of future applications.
