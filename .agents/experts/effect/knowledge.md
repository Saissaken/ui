# Effect UI expert: knowledge

What the Effect UI expert knows. Part 1 is Effect UI itself, part 2 is how `@ui-sdk/effect` is built, part 3 is the checklist a review walks. Pinned to what the repo installs: `effect` 4.1 and `@effect/ui` from `vendor/effect-ui-6679263.tgz`, which isn't on npm yet. When an Effect UI release changes an API, update this file.

Last checked: 2026-11-28, against `node_modules/@effect/ui/dist`.

## 1. Effect UI

### Components

- `Html.component({ name, model, message, events }).make({ init, update, view })`. `view: (h, model)` gets the builder first and the Model second. `update` returns the next Model through `$`, and `$.emit` sends an event to the parent.
- A child component renders where its parent's view calls it; siblings need distinct `key`s, and repeated elements need `.key(...)`. Unkeyed elements are matched by position, so an element that appears in front of another can be morphed into it.
- An element builder is immutable. `forward(fn)` hooks run last-set first and see the builder as it will be finished; `onMount(mount)` runs a `Mount` while the element is in the page and releases it when it goes.
- `.prop("value", v)` makes `value`, `checked`, `selected` and `open` controlled: the host puts the Model's value back after every patch and every event that could change it. `.attr("value", v)` is only the attribute.
- Subscriptions (`Subscription.make`) turn outside sources into Messages for as long as the component lives.

### Server rendering and hydration

- `HtmlServer.renderToHtml` keeps a tape of the elements and serializes their attributes at the end. A parent part's forward runs before its child components render.
- `HtmlHydrate.hydrate` adopts the server's elements. A control the user changed before adoption keeps what it shows.

### What it doesn't have

- No portals: an element renders where its view puts it. Popups use the top layer instead.
- No context: values pass down as arguments, as `field.control(h.input)` does.

## 2. How `@ui-sdk/effect` is built

- `createParts(primitive, options)` in `src/create-parts.ts` builds each component: one core instance per component, one part per rendered slot, a `BindPart` mount that binds each part's element to core and keeps its attributes current without a render (`keepAttrs`).
- The view reads `present(slot)` and `stateOf(slot)`; each read is tracked, and the component renders again only when a read's answer changes, compared as core compares a slot's state (`sameSlotState`).
- Events: a part's callbacks emit `<Slot><Name>` events, and a component's `onEmit` maps them to the parent's Messages.
- Options worth knowing: `textValue` (text fields whose `value` goes back when the parent keeps it), `madeValue` (repeated slots core keys itself), `native` (attributes a slot's element takes from props), `ownKey` (slots keyed by their name, like a popup's sheet viewport), `serverContent` (what a slot renders on the server).
- `test/after-mount.test.ts` finds each component's tags by matching its source, so `createParts`' first argument stays a bare identifier.
- `fieldControlId(field)` gives a NumberInput or PasswordInput its `controlId`, and a Slider its `thumbInputId`, inside a Field.

## 3. Review checklist

- Does the view read only what it renders, through `present` and `stateOf`, so it renders again only when that changes?
- Is every repeated element keyed, and every sibling component keyed?
- Does the server render the same markup the client hydrates, ids and `aria-*` references included?
- Do events reach the parent as Messages, never as callbacks that write state behind the Model's back?
- Does a new part attribute survive `keepAttrs`, which rewrites a part's attributes as core's state changes?
