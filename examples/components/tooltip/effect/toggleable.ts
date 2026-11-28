import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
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
    h.div.attr("data-slot", "row").children(
      h.span.attr("data-slot", "label").children("Storage"),
      Tooltip(h, {
        props: { toggleable: true },
        view: (tooltip) =>
          contents(h).children(
            tooltip
              .trigger(h.button)
              .attrs({ "aria-label": "About storage", "data-size": "sm" })
              .children(
                icon(h).children(
                  h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
                  h.path.attr("d", "M12 16v-4"),
                  h.path.attr("d", "M12 8h.01")
                )
              ),
            tooltip.present("content")
              ? tooltip
                  .content(h.div)
                  .children("Files in the trash still use storage.")
              : null
          ),
      }),
      h.span.attr("data-slot", "hint").children("12.4 of 15 GB used")
    ),
})

export { Example }
