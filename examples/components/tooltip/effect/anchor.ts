import { Component, Mount } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Effect, Schema } from "effect"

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

let row: HTMLElement | undefined

const KeepRow = Mount.make("KeepRow", {}, (node: HTMLElement) =>
  Effect.sync(() => {
    row = node
    return Component.noop
  })
)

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
          field.label(h.label).children("Webhook URL"),
          h.div
            .attr("data-slot", "row")
            .onMount(KeepRow())
            .children(
              Input(h, {
                key: "input",
                view: (input) =>
                  input
                    .root(field.control(h.input))
                    .attr("placeholder", "https://"),
              }),
              Tooltip(h, {
                key: "tooltip",
                view: (tooltip) => {
                  const content = {
                    anchor: row,
                    side: "bottom",
                    align: "start",
                  } as const
                  return contents(h).children(
                    tooltip
                      .trigger(h.button)
                      .attr("aria-label", "About webhooks")
                      .children(
                        icon(h).children(
                          h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
                          h.path.attr("d", "M12 16v-4"),
                          h.path.attr("d", "M12 8h.01")
                        )
                      ),
                    tooltip.present("content", content)
                      ? tooltip
                          .content(h.div, content)
                          .children(
                            "We send a POST request here for every new order."
                          )
                      : null
                  )
                },
              })
            )
        ),
    }),
})

export { Example }
