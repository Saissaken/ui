import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Waterfall, type WaterfallData } from "@ui-sdk/effect/waterfall"
import { Schema } from "effect"

const trace: WaterfallData = [
  {
    value: "render",
    label: "render /dashboard",
    start: 0,
    duration: 1200,
    children: [
      { value: "session", label: "session", start: 20, duration: 80 },
      { value: "metrics", label: "metrics", start: 110, duration: 640 },
      { value: "alerts", label: "alerts", start: 110, duration: 260 },
      { value: "html", label: "stream html", start: 760, duration: 420 },
    ],
  },
]

const spans = [trace[0]!, ...trace[0]!.children!]
const full: [number, number] = [0, 1200]

function zoomed([start, end]: readonly [number, number], factor: number) {
  const center = (start + end) / 2
  const half = Math.min(((end - start) * factor) / 2, full[1] / 2)
  const from = Math.min(Math.max(full[0], center - half), full[1] - half * 2)
  return [from, from + half * 2] as [number, number]
}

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

const Range = Schema.Tuple([Schema.Number, Schema.Number])

const Message = UiSchema.TaggedEnum({
  Zoomed: { range: Range },
})

const Example = Html.component({
  name: "Example",
  model: Range,
  message: Message,
}).make({
  init: () => full,
  update: ($, message) =>
    Message.match(message, {
      Zoomed: ({ range }) => $.set(range),
    }),
  view: (h, range) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => Message.Zoomed({ range: zoomed(range, 0.5) }))
          .children("Zoom In"),
        h.button
          .attr("type", "button")
          .on("click", () => Message.Zoomed({ range: zoomed(range, 2) }))
          .children("Zoom Out"),
        h.button
          .attr("type", "button")
          .on("click", () => Message.Zoomed({ range: full }))
          .children("Reset")
      ),
      Waterfall(h, {
        props: {
          items: trace,
          range: [range[0], range[1]],
          defaultExpanded: ["render"],
          defaultValue: "metrics",
        },
        view: (waterfall) =>
          waterfall
            .root(h.div)
            .attr("aria-label", "Dashboard render")
            .children(
              waterfall.headerRow(h.div).children(
                waterfall.columnHeader(h.div).children("Span"),
                waterfall
                  .columnHeader(h.div)
                  .attr("aria-label", "Timeline")
                  .children(
                    waterfall.axis(h.div).children(
                      ...waterfall.stateOf("axis").ticks.map((tick) =>
                        waterfall
                          .tick(h.span.key(String(tick.time)), {
                            time: tick.time,
                          })
                          .children(tick.label)
                      )
                    )
                  )
              ),
              ...spans.map((span) => {
                const row = { value: span.value }
                return waterfall
                  .row(h.div.key(span.value), row)
                  .children(
                    waterfall
                      .rowHeader(h.div, row)
                      .children(
                        span.children
                          ? waterfall
                              .indicator(h.span, row)
                              .children(chevron(h))
                          : null,
                        span.label
                      ),
                    waterfall.bar(h.div, row)
                  )
              })
            ),
      })
    ),
})

export { Example }
