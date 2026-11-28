import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { FieldSet } from "@ui-sdk/effect/field"
import { Switch } from "@ui-sdk/effect/switch"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const settings = [
  { name: "updates", label: "Product updates", defaultChecked: false },
  { name: "security", label: "Security alerts", defaultChecked: true },
  {
    name: "digest",
    label: "Weekly digest",
    value: "weekly",
    defaultChecked: true,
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
        const pairs = entries.map(([name, value]) => `${name}=${value}`)
        return $.emit(
          log(
            pairs.length ? `Submitted ${pairs.join("&")}` : "Submitted nothing"
          )
        )
      },
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        FieldSet(h, {
          view: (set) =>
            set.set(h.fieldset).children(
              set.legend(h.legend).children("Email notifications"),
              ...settings.map((setting) =>
                Switch(h, {
                  key: setting.name,
                  props: {
                    name: setting.name,
                    value: setting.value,
                    defaultChecked: setting.defaultChecked,
                  },
                  view: (control) =>
                    h.label
                      .attr("data-slot", "label")
                      .children(
                        setting.label,
                        control.root(h.button).children(control.thumb(h.span)),
                        control.input(h.input)
                      ),
                })
              )
            ),
        }),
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
