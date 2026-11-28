import { Component, Mount, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  visibleWaterfallRows,
  Waterfall,
  type WaterfallData,
} from "@ui-sdk/effect/waterfall"
import { Effect, Schema } from "effect"

const trace: WaterfallData = Array.from({ length: 2000 }, (_, job) => ({
  value: `job-${job + 1}`,
  label: `job ${job + 1}`,
  start: job * 4,
  duration: 60,
  children: Array.from({ length: 4 }, (_, step) => ({
    value: `job-${job + 1}/step-${step + 1}`,
    label: `step ${step + 1}`,
    start: job * 4 + step * 15,
    duration: 15,
  })),
}))

const row = 32
const height = 288

const chevron = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "m9 18 6-6-6-6"))

let scroller: HTMLElement | undefined

const KeepScroller = Mount.make("KeepScroller", {}, (node: HTMLElement) =>
  Effect.sync(() => {
    scroller = node
    return Component.noop
  })
)

const reveal = (index: number) => {
  const el = scroller
  if (!el) {
    return
  }
  const top = index * row
  if (top < el.scrollTop) {
    el.scrollTop = top
  } else if (top + row > el.scrollTop + el.clientHeight) {
    el.scrollTop = top + row - el.clientHeight
  }
}

const Message = UiSchema.TaggedEnum({
  Scrolled: { top: Schema.Number },
  Expanded: { expanded: Schema.Array(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    scrollTop: Schema.Number,
    expanded: Schema.Array(Schema.String),
  }),
  message: Message,
}).make({
  init: () => ({ scrollTop: 0, expanded: ["job-1"] }),
  update: ($, message) =>
    Message.match(message, {
      Scrolled: ({ top }) => $.evolve({ scrollTop: top }),
      Expanded: ({ expanded }) => $.evolve({ expanded }),
    }),
  view: (h, model) => {
    const rows = visibleWaterfallRows(trace, model.expanded)
    const start = Math.max(0, Math.floor(model.scrollTop / row) - 4)
    const end = Math.min(
      rows.length,
      Math.ceil((model.scrollTop + height) / row) + 4
    )
    return h.div
      .attr("data-slot", "scroll")
      .onMount(KeepScroller())
      .on("scroll", ({ top }) => Message.Scrolled({ top }))
      .children(
        Waterfall(h, {
          props: {
            items: trace,
            range: [0, 400],
            expanded: [...model.expanded],
            onHighlight: (_value, { index }) => reveal(index),
          },
          onEmit: (event) =>
            event._tag === "ExpandedChange"
              ? Message.Expanded({ expanded: event.args[0] })
              : event._tag === "Highlight"
                ? Message.Scrolled({
                    top: scroller?.scrollTop ?? model.scrollTop,
                  })
                : undefined,
          view: (waterfall) =>
            waterfall
              .root(h.div)
              .attr("aria-label", "Build trace")
              .attr("aria-rowcount", String(rows.length))
              .style({ height: `${rows.length * row}px` })
              .children(
                ...rows.slice(start, end).map((visible) => {
                  const props = { value: visible.item.value }
                  return waterfall
                    .row(h.div.key(visible.item.value), props)
                    .attr("aria-rowindex", String(visible.index + 1))
                    .style({ top: `${visible.index * row}px` })
                    .children(
                      waterfall
                        .rowHeader(h.div, props)
                        .children(
                          visible.item.children
                            ? waterfall
                                .indicator(h.span, props)
                                .children(chevron(h))
                            : null,
                          visible.item.label
                        ),
                      waterfall.bar(h.div, props)
                    )
                })
              ),
        })
      )
  },
})

export { Example }
