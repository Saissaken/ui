import { Html } from "@effect/ui/html"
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

const Scissors = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.circle.attrs({ cx: "6", cy: "6", r: "3" }),
    h.path.attr("d", "M8.12 8.12 12 12"),
    h.path.attr("d", "M20 4 8.12 15.88"),
    h.circle.attrs({ cx: "6", cy: "18", r: "3" }),
    h.path.attr("d", "M14.8 14.8 20 20")
  )

const Copy = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.rect.attrs({
      width: "14",
      height: "14",
      x: "8",
      y: "8",
      rx: "2",
      ry: "2",
    }),
    h.path.attr("d", "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2")
  )

const Clipboard = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.rect.attrs({ width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1" }),
    h.path.attr(
      "d",
      "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"
    )
  )

const clipboard = [
  { label: "Cut", icon: Scissors },
  { label: "Copy", icon: Copy },
  { label: "Paste", icon: Clipboard },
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
          .attr("aria-label", "Edit")
          .children(
            toolbar
              .group(h.div.key("clipboard"))
              .attr("aria-label", "Clipboard")
              .children(
                ...clipboard.map((item) =>
                  toolbar
                    .button(h.button.key(item.label))
                    .attr("aria-label", item.label)
                    .on("click", () => log(item.label))
                    .children(item.icon(h))
                )
              ),
            toolbar.separator(h.div.key("separator")),
            toolbar
              .group(h.div.key("history"), { disabled: true })
              .attr("aria-label", "History")
              .children(
                toolbar
                  .button(h.button.key("undo"), { groupDisabled: true })
                  .attr("aria-label", "Undo")
                  .children(
                    icon(h).children(
                      h.path.attr("d", "M3 7v6h6"),
                      h.path.attr(
                        "d",
                        "M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"
                      )
                    )
                  ),
                toolbar
                  .button(h.button.key("redo"), { groupDisabled: true })
                  .attr("aria-label", "Redo")
                  .children(
                    icon(h).children(
                      h.path.attr("d", "M21 7v6h-6"),
                      h.path.attr(
                        "d",
                        "M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"
                      )
                    )
                  )
              )
          ),
    }),
})

export { Example }
