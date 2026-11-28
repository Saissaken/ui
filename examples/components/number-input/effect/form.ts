import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import {
  NumberInput,
  type NumberInputOptions,
} from "@ui-sdk/effect/number-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const MinusIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"))

const PlusIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"), h.path.attr("d", "M12 5v14"))

const fields: Array<{ label: string; props: NumberInputOptions }> = [
  { label: "Quantity", props: { name: "quantity", defaultValue: 2, min: 1 } },
  {
    label: "Tip",
    props: {
      name: "tip",
      defaultValue: 4.5,
      min: 0,
      step: 0.5,
      format: { style: "currency", currency: "USD" },
    },
  },
]

const Message = UiSchema.TaggedEnum({
  Submitted: {
    entries: Schema.Array(Schema.Tuple([Schema.String, Schema.String])),
  },
})

const field = <M>(h: Html.H<M>, label: string, props: NumberInputOptions) =>
  Field(h, {
    key: label,
    view: (field) =>
      field.root(h.div).children(
        field.label(h.label).children(label),
        NumberInput(h, {
          props,
          view: (input) =>
            input
              .root(h.div)
              .children(
                input
                  .group(h.div)
                  .children(
                    input
                      .decrement(h.button)
                      .attr("aria-label", "Decrease")
                      .children(MinusIcon(h)),
                    input.control(h.input),
                    input
                      .increment(h.button)
                      .attr("aria-label", "Increase")
                      .children(PlusIcon(h))
                  ),
                input.hiddenInput(h.input)
              ),
        })
      ),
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
      Submitted: ({ entries }) =>
        $.emit(
          log(
            `Submitted ${entries.map(([name, value]) => `${name}=${value}`).join(", ")}`
          )
        ),
    }),
  view: (h) => {
    const form = h.id("form")
    return h.div.attr("data-slot", "stack").children(
      h.form
        .attrs({ "data-slot": "stack", id: form })
        .on("submit", ({ entries }) => Message.Submitted({ entries }))
        .children(...fields.map(({ label, props }) => field(h, label, props))),
      field(h, "Gift cards", {
        name: "gift-cards",
        form,
        defaultValue: 0,
        min: 0,
      }),
      h.div
        .attr("data-slot", "row")
        .children(
          h.button.attrs({ type: "reset", form }).children("Reset"),
          h.button
            .attrs({ type: "submit", form, "data-variant": "solid" })
            .children("Save")
        )
    )
  },
})

export { Example }
