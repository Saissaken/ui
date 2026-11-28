import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Label } from "@ui-sdk/effect/label"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Checkbox(h, {
      view: (checkbox) =>
        Label(h, {
          view: (label) =>
            label.root(h.label).children(
              checkbox.root(h.button).children(
                checkbox.present("indicator")
                  ? checkbox.indicator(h.span).children(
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
                    )
                  : null
              ),
              checkbox.input(h.input),
              "Accept terms and conditions"
            ),
        }),
    }),
})

export { Example }
