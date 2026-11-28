import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { SegmentedControl } from "@ui-sdk/effect/segmented-control"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const settings = [
  {
    name: "theme",
    label: "Theme",
    required: true,
    defaultValue: "system",
    description: "System follows your device's setting.",
    items: [
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
      { value: "system", label: "System" },
    ],
  },
  {
    name: "density",
    label: "Density",
    required: false,
    defaultValue: "comfortable",
    description: null,
    items: [
      { value: "compact", label: "Compact" },
      { value: "comfortable", label: "Comfortable" },
    ],
  },
]

const Entries = Schema.Array(Schema.Tuple([Schema.String, Schema.String]))

const Message = UiSchema.TaggedEnum({ Submitted: { entries: Entries } })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) => {
        const get = (key: string) =>
          String(entries.find(([name]) => name === key)?.[1] ?? null)
        return $.emit(
          log(`Saved theme=${get("theme")}, density=${get("density")}`)
        )
      },
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        ...settings.map((setting) =>
          Field(h, {
            key: setting.name,
            view: (field) =>
              field.root(h.div).children(
                field.label(h.label).children(setting.label),
                SegmentedControl(h, {
                  props: {
                    name: setting.name,
                    required: setting.required,
                    defaultValue: setting.defaultValue,
                  },
                  view: (control) =>
                    control.root(h.div).children(
                      control.present("indicator")
                        ? control.indicator(h.span)
                        : null,
                      ...setting.items.flatMap((option) => {
                        const item = { value: option.value }
                        return [
                          control
                            .item(h.button.key(option.value), item)
                            .children(option.label),
                          control.input(
                            h.input.key(`${option.value}-input`),
                            item
                          ),
                        ]
                      })
                    ),
                }),
                setting.description
                  ? field.description(h.p).children(setting.description)
                  : null
              ),
          })
        ),
        h.div
          .attr("data-slot", "row")
          .children(
            h.button
              .attrs({ type: "submit", "data-variant": "solid" })
              .children("Save"),
            h.button.attr("type", "reset").children("Reset")
          )
      ),
})

export { Example }
