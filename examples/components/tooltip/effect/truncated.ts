import { Component, Mount } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip, type TooltipOptions } from "@ui-sdk/effect/tooltip"
import { Effect, Schema } from "effect"

const files = [
  "Quarterly report, final revised version for the board.pdf",
  "Notes.txt",
  "Design review recording, October 2nd.mp4",
  "Budget.xlsx",
]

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

const texts = new Map<string, HTMLElement>()

const KeepText = Mount.make(
  "KeepText",
  { args: { name: Schema.String } },
  (node: HTMLElement, { name }) =>
    Effect.sync(() => {
      texts.set(name, node)
      return Component.noop
    })
)

const onlyWhenTruncated =
  (name: string): TooltipOptions["onOpenChange"] =>
  (open, details) => {
    const span = texts.get(name)
    if (open && span && span.scrollWidth <= span.clientWidth) {
      details.cancel()
    }
  }

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.ul.children(
      ...files.map((name) =>
        h.li.key(name).children(
          Tooltip(h, {
            key: name,
            props: { type: "label", onOpenChange: onlyWhenTruncated(name) },
            view: (tooltip) =>
              contents(h).children(
                tooltip
                  .trigger(h.button)
                  .children(
                    icon(h).children(
                      h.path.attr(
                        "d",
                        "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
                      ),
                      h.path.attr("d", "M14 2v5a1 1 0 0 0 1 1h5")
                    ),
                    h.span.onMount(KeepText({ name })).children(name)
                  ),
                tooltip.present("content")
                  ? tooltip.content(h.div).children(name)
                  : null
              ),
          })
        )
      )
    ),
})

export { Example }
