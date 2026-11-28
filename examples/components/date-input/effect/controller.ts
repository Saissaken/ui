import { Html } from "@effect/ui/html"
import { createDateInputController, DateInput } from "@ui-sdk/effect/date-input"
import { Field } from "@ui-sdk/effect/field"
import { Schema } from "effect"

const publish = createDateInputController()

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            publish.setValue("2026-12-25")
            return undefined
          })
          .children("Christmas"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            publish.focus("year")
            return undefined
          })
          .children("Edit Year"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            publish.clear()
            return undefined
          })
          .children("Clear")
      ),
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Publish on"),
            DateInput(h, {
              props: { controller: publish },
              view: (input) =>
                input.root(h.div).children(
                  ...input.stateOf("root").segments.map((segment) =>
                    segment.editable
                      ? input.segment(h.input.key(segment.key), {
                          segment,
                          id: segment.key,
                        })
                      : input
                          .segment(h.span.key(segment.key), {
                            segment,
                            id: segment.key,
                          })
                          .children(segment.text)
                  ),
                  input.hiddenInput(h.input)
                ),
            })
          ),
      })
    ),
})

export { Example }
