import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Toolbar } from "@ui-sdk/effect/toolbar"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const zooms = ["50%", "75%", "100%", "150%", "200%"]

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

const Message = UiSchema.TaggedEnum({
  Zoomed: { zoom: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
  events: Log,
}).make({
  init: () => "100%",
  update: ($, message) =>
    Message.match(message, {
      Zoomed: ({ zoom }) => $.set(zoom).emit(log(`Zoom ${zoom}`)),
    }),
  view: (h, zoom) => {
    const index = zooms.indexOf(zoom)
    const step = (by: number) => () => {
      const next = zooms[index + by]
      return next === undefined ? undefined : Message.Zoomed({ zoom: next })
    }
    return Toolbar(h, {
      view: (toolbar) =>
        toolbar
          .root(h.div)
          .attr("aria-label", "View")
          .children(
            toolbar
              .button(h.button.key("out"), { disabled: index === 0 })
              .attr("aria-label", "Zoom out")
              .on("click", step(-1))
              .children(
                icon(h).children(
                  h.circle.attrs({ cx: "11", cy: "11", r: "8" }),
                  h.line.attrs({
                    x1: "21",
                    x2: "16.65",
                    y1: "21",
                    y2: "16.65",
                  }),
                  h.line.attrs({ x1: "8", x2: "14", y1: "11", y2: "11" })
                )
              ),
            Select(h, {
              key: "zoom",
              props: { items: zooms, value: zoom },
              onEmit: (event) =>
                event._tag === "ValueChange" && event.args[0]
                  ? Message.Zoomed({ zoom: event.args[0] })
                  : undefined,
              view: (select) =>
                contents(h).children(
                  select
                    .trigger(toolbar.button(h.button))
                    .attr("aria-label", "Zoom")
                    .children(
                      select
                        .value(h.span)
                        .children(select.stateOf("value").label),
                      icon(h).children(
                        h.path.attr("d", "m7 15 5 5 5-5"),
                        h.path.attr("d", "m7 9 5-5 5 5")
                      )
                    ),
                  select.present("content")
                    ? select.content(h.div).children(
                        ...zooms.map((value) =>
                          select.item(h.div.key(value), { value }).children(
                            value,
                            select.present("item-indicator", {
                              item: value,
                            })
                              ? select
                                  .itemIndicator(h.span, { item: value })
                                  .children(
                                    icon(h).children(
                                      h.path.attr("d", "M20 6 9 17l-5-5")
                                    )
                                  )
                              : null
                          )
                        )
                      )
                    : null
                ),
            }),
            toolbar
              .button(h.button.key("in"), {
                disabled: index === zooms.length - 1,
              })
              .attr("aria-label", "Zoom in")
              .on("click", step(1))
              .children(
                icon(h).children(
                  h.circle.attrs({ cx: "11", cy: "11", r: "8" }),
                  h.line.attrs({
                    x1: "21",
                    x2: "16.65",
                    y1: "21",
                    y2: "16.65",
                  }),
                  h.line.attrs({ x1: "11", x2: "11", y1: "8", y2: "14" }),
                  h.line.attrs({ x1: "8", x2: "14", y1: "11", y2: "11" })
                )
              )
          ),
    })
  },
})

export { Example }
