import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { ColorPicker } from "@ui-sdk/effect/color-picker"
import { Field } from "@ui-sdk/effect/field"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const hue = { channel: "hue", id: "hue" } as const

const Message = UiSchema.TaggedEnum({
  Submitted: { brand: Schema.NullOr(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ brand }) => $.emit(log(`Submitted brand=${brand}`)),
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) =>
        Message.Submitted({
          brand: entries.find(([key]) => key === "brand")?.[1] ?? null,
        })
      )
      .children(
        Field(h, {
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Brand color"),
              ColorPicker(h, {
                props: { name: "brand", defaultValue: "#f97316" },
                view: (picker) =>
                  picker
                    .root(field.control(h.div))
                    .children(
                      picker.area(h.div).children(picker.areaThumb(h.div)),
                      h.div
                        .attr("data-slot", "row")
                        .children(
                          picker.swatch(h.div),
                          picker
                            .slider(h.div, hue)
                            .children(picker.sliderThumb(h.div, hue))
                        ),
                      picker.hiddenInput(h.input)
                    ),
              })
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
