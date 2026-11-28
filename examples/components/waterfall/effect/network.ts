import { Html } from "@effect/ui/html"
import { Waterfall, type WaterfallData } from "@ui-sdk/effect/waterfall"
import { Schema } from "effect"

const requests: WaterfallData = [
  { value: "document", label: "/", start: 0, duration: 182 },
  { value: "styles", label: "app.css", start: 190, duration: 96 },
  { value: "script", label: "app.js", start: 192, duration: 410 },
  { value: "font", label: "inter.woff2", start: 300, duration: 220 },
  { value: "user", label: "api/user", start: 610, duration: 240 },
  { value: "avatar", label: "avatar.png", start: 860, duration: 150 },
]

const sizes: Record<string, string> = {
  document: "14 kB",
  styles: "8 kB",
  script: "212 kB",
  font: "48 kB",
  user: "1 kB",
  avatar: "36 kB",
}

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Waterfall(h, {
      props: {
        items: requests,
        getBarLabel: (request, { start, duration }) =>
          `${sizes[request.value]}, starts at ${start}, takes ${duration}`,
      },
      view: (waterfall) => {
        const axis = { maxTicks: 5 }
        return waterfall
          .root(h.div)
          .attr("aria-label", "Network requests")
          .children(
            waterfall.headerRow(h.div).children(
              waterfall.columnHeader(h.div).children("Name"),
              waterfall.columnHeader(h.div).children("Size"),
              waterfall
                .columnHeader(h.div)
                .attr("aria-label", "Timeline")
                .children(
                  waterfall.axis(h.div, axis).children(
                    ...waterfall.stateOf("axis", axis).ticks.map((tick) =>
                      waterfall
                        .tick(h.span.key(String(tick.time)), {
                          time: tick.time,
                        })
                        .children(tick.label)
                    )
                  ),
                  waterfall
                    .mark(h.span, { time: 620 })
                    .children("DOMContentLoaded")
                )
            ),
            ...requests.map((request) => {
              const row = { value: request.value }
              return waterfall
                .row(h.div.key(request.value), row)
                .children(
                  waterfall.rowHeader(h.div, row).children(request.label),
                  waterfall.cell(h.div, row).children(sizes[request.value]),
                  waterfall.bar(h.div, row)
                )
            })
          )
      },
    }),
})

export { Example }
