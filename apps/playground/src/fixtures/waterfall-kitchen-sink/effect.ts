import { Html } from "@effect/ui/html"
import { createWaterfallController, Waterfall } from "@ui-sdk/effect/waterfall"
import { Schema } from "effect"
import { flatWaterfall, waterfallFixture } from "tests/fixtures/waterfall.ts"
import { mountEffect } from "../../effect/mount"
import { kitchenSink, type Env } from "./shell"
import { barLabels, formats, items, type Variant } from "./variants"

const spans = flatWaterfall(items)

// One variant's waterfall, which logs each change to the page.
function fixture(variant: Variant, env: Env) {
  const controller = createWaterfallController()
  if (variant.controller) {
    env.controls([
      ["expandAll()", () => controller.expandAll()],
      ["collapseAll()", () => controller.collapseAll()],
      ["reveal('flags')", () => controller.reveal("flags")],
    ])
  }
  return Html.component({
    name: "Fixture",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      Waterfall(h, {
        props: {
          items,
          controller,
          range: variant.range,
          format: variant.format && formats[variant.format],
          getBarLabel: variant.barLabel && barLabels[variant.barLabel],
          ...variant.options,
          onValueChange: (value, details) =>
            env.log(`valueChange ${value} (${details.reason})`),
          onExpandedChange: (expanded, details) =>
            env.log(`expandedChange [${expanded}] (${details.reason})`),
        },
        view: (waterfall) => {
          const row = (
            item: { value: string; label: string; children?: unknown },
            status: string | undefined,
            cell: boolean
          ) => {
            const props = { value: item.value }
            return waterfall
              .row(h.div.key(item.value), props)
              .children(
                waterfall
                  .rowHeader(h.div, props)
                  .children(
                    item.children ? waterfall.indicator(h.span, props) : null,
                    item.label
                  ),
                cell ? waterfall.cell(h.div, props).children(status) : null,
                waterfall.bar(h.div, props)
              )
          }
          const tick = (time: number) =>
            waterfall
              .tick(h.span.key(String(time)), { time })
              .children(waterfall.stateOf("tick", { time }).label)
          const axis = { maxTicks: 4 }
          return waterfall
            .root(h.div)
            .attr("aria-label", waterfallFixture.label)
            .children(
              ...(variant.columns
                ? [
                    waterfall.headerRow(h.div).children(
                      waterfall.columnHeader(h.div).children("Name"),
                      waterfall.columnHeader(h.div).children("Status"),
                      waterfall
                        .columnHeader(h.div)
                        .attr("aria-label", "Timeline")
                        .children(
                          waterfall
                            .axis(h.div, axis)
                            .children(
                              ...waterfall
                                .stateOf("axis", axis)
                                .ticks.map((data) => tick(data.time))
                            ),
                          waterfall
                            .mark(h.span, {
                              time: waterfallFixture.mark.time,
                            })
                            .children(waterfallFixture.mark.label)
                        )
                    ),
                    ...spans.map((span) => row(span, span.status, true)),
                  ]
                : // The rows the waterfall renders by itself without children.
                  waterfall.api.internal
                    .all()
                    .map((item) => row(item, undefined, false)))
            )
        },
      }),
  })
}

function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(fixture(variant, env), slot)
  })
  // The shell names the frameworks it knows, and Effect isn't one of them yet.
  document.title = "Waterfall kitchen sink · Effect"
}

export { fixture, mount }
