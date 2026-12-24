# Effect UI expert: decisions

What's already decided about `@ui-sdk/effect`, and what's known and open. The expert never re-raises a **Settled** item as a finding.

Last reviewed: the `effect-ui-adapter` branch (2026-11-28, the first version of the adapter).

## Settled

- **Built like the Solid adapter.** Same components, parts, docs pages and examples; the shared Playwright specs run on the `effect`, `effect-data` and `effect-ssr` fixtures.
- **`@ui-sdk/core/renderer` is used as the other adapters use it**, though it isn't public API.
- **No `container` portal.** Effect UI has no portals, and popups open in the top layer, so `container` is accepted and ignored.
- **A popup's sheet viewport is keyed** (`ownKey: ["viewport"]`), so content that moves into it leaves its old element instead of keeping stale placement attributes.

## Known and open

- **Effect UI ships in `effect` itself.** The package imports `effect/ui` and needs `effect` 4.2.0 or newer.
- **A toolbar's server markup has no single tab stop.** The server builds a parent's parts before its child components, so the toolbar can't tell which item is first.
- **Composed items in a Select or Combobox don't show the selected label in server markup**, for the same reason.
- **A range Slider in a Field isn't labelled by the field's label**: its group never hears of it.
- **A Field doesn't pass `name` to a NumberInput, PasswordInput or Slider.** A disabled Field does disable the controls inside it, through a shared value, as the other adapters' field context does, except inside a popup's content.
- **No inline preferences script.** Pages render `preferencesScript` themselves.
