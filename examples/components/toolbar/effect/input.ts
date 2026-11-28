import { Html } from "@effect/ui/html"
import { NumberInput } from "@ui-sdk/effect/number-input"
import { Toolbar } from "@ui-sdk/effect/toolbar"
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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Toolbar(h, {
      view: (toolbar) =>
        toolbar
          .root(h.div)
          .attr("aria-label", "Text")
          .children(
            NumberInput(h, {
              key: "size",
              props: { defaultValue: 14, min: 8, max: 72 },
              view: (size) =>
                size.root(h.div).children(
                  size.group(h.div).children(
                    size
                      .decrement(h.button)
                      .attr("aria-label", "Decrease font size")
                      .children(icon(h).children(h.path.attr("d", "M5 12h14"))),
                    size
                      .control(toolbar.input(h.input))
                      .attr("aria-label", "Font size"),
                    size
                      .increment(h.button)
                      .attr("aria-label", "Increase font size")
                      .children(
                        icon(h).children(
                          h.path.attr("d", "M5 12h14"),
                          h.path.attr("d", "M12 5v14")
                        )
                      )
                  )
                ),
            }),
            toolbar.separator(h.div.key("separator")),
            toolbar
              .input(h.input.key("find"))
              .attrs({ "aria-label": "Find", placeholder: "Find…" })
          ),
    }),
})

export { Example }
