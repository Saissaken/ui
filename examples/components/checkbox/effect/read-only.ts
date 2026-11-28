import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Field } from "@ui-sdk/effect/field"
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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          Checkbox(h, {
            props: { name: "two-factor", defaultChecked: true, readOnly: true },
            view: (checkbox) =>
              contents(h).children(
                checkbox
                  .root(h.button)
                  .children(
                    checkbox.present("indicator")
                      ? checkbox.indicator(h.span).children(check(h))
                      : null
                  ),
                checkbox.input(h.input)
              ),
          }),
          h.div
            .attr("data-slot", "stack")
            .children(
              field
                .label(h.label)
                .children("Require two-factor authentication"),
              field
                .description(h.p)
                .children("Your organization requires this setting.")
            )
        ),
    }),
})

export { Example }
