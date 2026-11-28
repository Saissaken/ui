import { Html } from "@effect/ui/html"
import { Toggle } from "@ui-sdk/effect/toggle"
import { Toolbar } from "@ui-sdk/effect/toolbar"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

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

const styles = [
  { label: "Bold", icon: Bold },
  { label: "Italic", icon: Italic },
  { label: "Underline", icon: Underline },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    Toolbar(h, {
      view: (toolbar) =>
        toolbar
          .root(h.div)
          .attr("aria-label", "Formatting")
          .children(
            ...styles.map((style) =>
              Toggle(h, {
                key: style.label,
                props: { toolbar: () => toolbar.api.internal.scopeIn(false) },
                onEmit: {
                  PressedChange: ({ args: [pressed] }) =>
                    log(`${style.label} ${pressed ? "on" : "off"}`),
                },
                view: (toggle) =>
                  toggle
                    .root(h.button)
                    .attr("aria-label", style.label)
                    .children(toggle.icon(h.span).children(style.icon(h))),
              })
            ),
            toolbar.separator(h.div.key("separator")),
            toolbar
              .button(h.button.key("link"))
              .attr("aria-label", "Insert link")
              .on("click", () => log("Insert link"))
              .children(
                icon(h).children(
                  h.path.attr(
                    "d",
                    "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
                  ),
                  h.path.attr(
                    "d",
                    "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
                  )
                )
              )
          ),
    }),
})

export { Example }
