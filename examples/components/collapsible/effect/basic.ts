import { Html } from "@effect/ui/html"
import { Collapsible } from "@ui-sdk/effect/collapsible"
import { Schema } from "effect"

const items = [
  { name: "Linen shirt", price: "$48.00" },
  { name: "Canvas tote", price: "$18.00" },
  { name: "Wool socks", price: "$18.00" },
]

const chevron = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "m6 9 6 6 6-6"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Collapsible(h, {
      view: (collapsible) =>
        collapsible
          .root(h.div)
          .attr("data-variant", "card")
          .children(
            collapsible
              .trigger(h.button)
              .children(
                h.span
                  .attr("data-slot", "stack")
                  .children(
                    h.span("Order #4189"),
                    h.span.attr("data-slot", "hint").children("3 items, $84.00")
                  ),
                chevron(h)
              ),
            collapsible.present("panel")
              ? collapsible
                  .panel(h.div)
                  .children(
                    ...items.map((item) =>
                      h.div
                        .key(item.name)
                        .attr("data-slot", "row")
                        .children(h.span(item.name), h.span(item.price))
                    )
                  )
              : null
          ),
    }),
})

export { Example }
