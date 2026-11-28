import { Html } from "@effect/ui/html"
import { Collapsible } from "@ui-sdk/effect/collapsible"
import { Schema } from "effect"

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

const panel = { hiddenUntilFound: true }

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
                    h.span("Ingredients"),
                    h.span
                      .attr("data-slot", "hint")
                      .children("Morning buns, makes 12")
                  ),
                chevron(h)
              ),
            collapsible.present("panel", panel)
              ? collapsible
                  .panel(h.div, panel)
                  .children(
                    h.p(
                      "Flour, butter, brown sugar, eggs, a pinch of cardamom and sea salt."
                    )
                  )
              : null
          ),
    }),
})

export { Example }
