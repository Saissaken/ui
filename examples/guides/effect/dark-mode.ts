import { Command, Component, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Preferences, preferenceSubscription } from "@ui-sdk/effect/preferences"
import { SegmentedControl } from "@ui-sdk/effect/segmented-control"
import { Effect, Schema } from "effect"
import { colorScheme } from "../color-scheme"

const schemes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const

const Scheme = Schema.Literals(["light", "dark", "system"])

const Message = UiSchema.TaggedEnum({
  Chose: { value: Scheme },
  ChangedScheme: { value: Scheme },
})

const Save = Command.make("Save", { args: { value: Scheme } }, ({ value }) =>
  Effect.sync(() => {
    colorScheme.set(value)
    return Component.noop
  })
)

const ColorSchemeSwitcher = Html.component({
  name: "ColorSchemeSwitcher",
  model: Scheme,
  message: Message,
}).make({
  init: () => colorScheme.initialState.value,
  update: ($, message) =>
    Message.match(message, {
      Chose: ({ value }) => $.run(Save.make({ value })),
      ChangedScheme: ({ value }) => $.set(value),
    }),
  subscriptions: () => [
    preferenceSubscription(colorScheme, ({ value }) =>
      Message.ChangedScheme({ value })
    ),
  ],
  view: (h, value) =>
    SegmentedControl(h, {
      props: { value },
      onEmit: {
        ValueChange: ({ args: [next] }) =>
          Schema.is(Scheme)(next) ? Message.Chose({ value: next }) : undefined,
      },
      view: (control) =>
        control
          .root(h.div)
          .attr("aria-label", "Color scheme")
          .children(
            control.present("indicator") ? control.indicator(h.span) : null,
            ...schemes.flatMap((scheme) => {
              const item = { value: scheme.value }
              return [
                control
                  .item(h.button.key(scheme.value), item)
                  .children(scheme.label),
                control.input(h.input.key(`${scheme.value}-input`), item),
              ]
            })
          ),
    }),
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Preferences(h, { preferences: [colorScheme] }).children(
      h.div
        .attr("data-slot", "appearance")
        .children(
          h.div
            .attr("data-slot", "appearance-text")
            .children(
              h.p.attr("data-slot", "appearance-title").children("Appearance"),
              h.p
                .attr("data-slot", "appearance-description")
                .children("Pick a color scheme, or follow your system.")
            ),
          ColorSchemeSwitcher(h, {})
        )
    ),
})

export { Example }
