import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import {
  ConnectedTooltip,
  createTooltipController,
  Tooltip,
} from "@ui-sdk/effect/tooltip"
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

const Bold = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"
    )
  )

const Italic = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.line.attrs({ x1: "19", x2: "10", y1: "4", y2: "4" }),
    h.line.attrs({ x1: "14", x2: "5", y1: "20", y2: "20" }),
    h.line.attrs({ x1: "15", x2: "9", y1: "4", y2: "20" })
  )

const Underline = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M6 4v6a6 6 0 0 0 12 0V4"),
    h.line.attrs({ x1: "4", x2: "20", y1: "20", y2: "20" })
  )

const formats = [
  { icon: Bold, label: "Bold" },
  { icon: Italic, label: "Italic" },
  { icon: Underline, label: "Underline" },
]

const tooltip = createTooltipController<string>()

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div
      .attrs({ "data-slot": "row", role: "group", "aria-label": "Formatting" })
      .children(
        ...formats.map((format) =>
          ConnectedTooltip(h, {
            key: format.label,
            props: { controller: tooltip },
            view: (remote) =>
              remote
                .trigger(h.button, { payload: format.label })
                .attr("aria-label", format.label)
                .children(format.icon(h)),
          })
        ),
        Tooltip(h, {
          key: "tooltip",
          props: { controller: tooltip },
          view: (shared) => {
            const { payload } = shared.stateOf("content")
            return contents(h).children(
              shared.present("content")
                ? shared
                    .content(h.div)
                    .children(typeof payload === "string" ? payload : null)
                : null
            )
          },
        })
      ),
})

export { Example }
