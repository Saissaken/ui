import { Html } from "@effect/ui/html"
import { Checkbox, CheckboxGroup } from "@ui-sdk/effect/checkbox"
import { contents } from "@ui-sdk/effect/primitive"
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

const check = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const minus = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"))

const toppings = [
  { value: "cheese", label: "Cheese" },
  { value: "mushrooms", label: "Mushrooms" },
  { value: "olives", label: "Olives" },
  { value: "peppers", label: "Peppers" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.h3.attr("id", "parent-toppings").children("Toppings"),
      CheckboxGroup(h, {
        props: {
          defaultValue: ["cheese", "olives"],
          allValues: toppings.map((topping) => topping.value),
        },
        view: (group) =>
          contents(h).children(
            group
              .group(h.div)
              .attr("aria-labelledby", "parent-toppings")
              .children(
                Checkbox(h, {
                  key: "parent",
                  props: { parent: true, group: () => group.api },
                  view: (checkbox) =>
                    h.label
                      .attr("data-slot", "label")
                      .children(
                        checkbox
                          .root(h.button)
                          .children(
                            checkbox.present("indicator")
                              ? checkbox
                                  .indicator(h.span)
                                  .children(check(h), minus(h))
                              : null
                          ),
                        checkbox.input(h.input),
                        "Select all"
                      ),
                }),
                h.div.attr("data-slot", "stack").children(
                  ...toppings.map((topping) =>
                    Checkbox(h, {
                      key: topping.value,
                      props: { value: topping.value, group: () => group.api },
                      view: (checkbox) =>
                        h.label
                          .attr("data-slot", "label")
                          .children(
                            checkbox
                              .root(h.button)
                              .children(
                                checkbox.present("indicator")
                                  ? checkbox
                                      .indicator(h.span)
                                      .children(check(h))
                                  : null
                              ),
                            checkbox.input(h.input),
                            topping.label
                          ),
                    })
                  )
                )
              ),
            group.groupInput(h.input)
          ),
      })
    ),
})

export { Example }
