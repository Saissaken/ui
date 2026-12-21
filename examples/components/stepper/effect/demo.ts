import { Html } from "effect/ui/html"
import { Stepper } from "@ui-sdk/effect/stepper"
import { Schema } from "effect"

const steps = [
  {
    value: "address",
    title: "Address",
    description: "Where it ships",
    content: "Enter the shipping address.",
  },
  {
    value: "shipping",
    title: "Shipping",
    description: "How fast it comes",
    content: "Choose standard or express delivery.",
  },
  {
    value: "payment",
    title: "Payment",
    description: "How you pay",
    content: "Add a card or pay on delivery.",
  },
  {
    value: "review",
    title: "Review",
    description: "Check and place it",
    content: "Check the order, then place it.",
  },
]

const check = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Stepper(h, {
      view: (stepper) =>
        stepper
          .root(h.div)
          .attr("aria-label", "Checkout")
          .children(
            stepper.list(h.ol).children(
              ...steps.map((step, index) => {
                const value = { value: step.value }
                return stepper
                  .item(h.li.key(step.value), value)
                  .children(
                    stepper
                      .trigger(h.button, value)
                      .children(
                        stepper
                          .indicator(h.span, value)
                          .children(h.span(String(index + 1)), check(h))
                      ),
                    stepper.title(h.div, value).children(step.title),
                    stepper
                      .description(h.div, value)
                      .children(step.description),
                    index < steps.length - 1
                      ? stepper.separator(h.div, value)
                      : null
                  )
              })
            ),
            ...steps.map((step) =>
              stepper
                .panel(h.div.key(step.value), {
                  value: step.value,
                  keepMounted: true,
                })
                .children(step.content)
            ),
            h.div
              .attr("data-slot", "row")
              .children(
                stepper.previous(h.button).children("Back"),
                stepper
                  .next(h.button)
                  .attr("data-variant", "solid")
                  .children("Next")
              )
          ),
    }),
})

export { Example }
