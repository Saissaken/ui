import { Html } from "@effect/ui/html"
import { NumberInput } from "@ui-sdk/effect/number-input"
import { Schema } from "effect"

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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    NumberInput(h, {
      props: { defaultValue: 1, min: 0 },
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
                input.control(h.input).attr("aria-label", "Quantity"),
                input
                  .increment(h.button)
                  .attr("aria-label", "Increase")
                  .children(PlusIcon(h))
              ),
            input.hiddenInput(h.input)
          ),
    }),
})

export { Example }
