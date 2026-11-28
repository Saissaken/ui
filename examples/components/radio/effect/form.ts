import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const speeds = [
  { value: "standard", label: "Standard", detail: "Free, 5 to 7 days" },
  { value: "express", label: "Express", detail: "$9, 2 days" },
  { value: "overnight", label: "Overnight", detail: "$24, next day" },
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
        const shipping = entries.find(([name]) => name === "shipping")?.[1]
        return $.emit(log(`Submitted shipping=${String(shipping ?? null)}`))
      },
    }),
  view: (h) => {
    const checkout = h.id("checkout")
    return h.div.attr("data-slot", "stack").children(
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Shipping speed"),
            RadioGroup(h, {
              props: {
                name: "shipping",
                form: checkout,
                required: true,
                defaultValue: "standard",
              },
              view: (group) =>
                group.group(h.div).children(
                  ...speeds.map((speed) => {
                    const value = speed.value
                    return h.label
                      .key(value)
                      .attr("data-slot", "label")
                      .children(
                        group
                          .root(h.button, { value })
                          .children(
                            group.present("indicator", { value })
                              ? group.indicator(h.span, { value })
                              : null
                          ),
                        group.input(h.input, { value }),
                        speed.label,
                        h.span
                          .attr("data-slot", "hint")
                          .children(`(${speed.detail})`)
                      )
                  })
                ),
            })
          ),
      }),
      h.form
        .attrs({ "data-slot": "row", id: checkout })
        .on("submit", ({ entries }) => Message.Submitted({ entries }))
        .children(
          h.button
            .attrs({ type: "submit", "data-variant": "solid" })
            .children("Continue"),
          h.button.attr("type", "reset").children("Reset")
        )
    )
  },
})

export { Example }
