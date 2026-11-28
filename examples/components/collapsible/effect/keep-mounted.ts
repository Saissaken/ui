import { Html } from "@effect/ui/html"
import { Collapsible } from "@ui-sdk/effect/collapsible"
import { Field } from "@ui-sdk/effect/field"
import { Textarea } from "@ui-sdk/effect/textarea"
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

const panel = { keepMounted: true }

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
                    h.span("Add a delivery note"),
                    h.span
                      .attr("data-slot", "hint")
                      .children("Optional, for the courier")
                  ),
                chevron(h)
              ),
            collapsible.present("panel", panel)
              ? collapsible.panel(h.div, panel).children(
                  Field(h, {
                    view: (field) =>
                      field.root(h.div).children(
                        field.label(h.label).children("Delivery note"),
                        Textarea(h, {
                          view: (textarea) =>
                            textarea
                              .root(field.control(h.textarea))
                              .attr(
                                "placeholder",
                                "Leave it with the front desk…"
                              ),
                        })
                      ),
                  })
                )
              : null
          ),
    }),
})

export { Example }
