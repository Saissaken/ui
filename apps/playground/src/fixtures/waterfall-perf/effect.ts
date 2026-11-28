import { Html } from "@effect/ui/html"
import { Waterfall } from "@ui-sdk/effect/waterfall"
import { Schema } from "effect"
import { countRender, mountWhenAsked, perfSize } from "tests/fixtures/perf.ts"
import { flatWaterfall, longTrace } from "tests/fixtures/waterfall.ts"
import { mountEffect } from "../../effect/mount"

// A trace of N requests of two spans each, every row rendered, for the count
// gates. Every request starts collapsed, so its spans render hidden. A row
// and a bar count a render each time the waterfall's view builds them.
function fixture() {
  const trace = longTrace(perfSize(200))
  const spans = flatWaterfall(trace)
  return Html.component({
    name: "Fixture",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      h.div.class("fixture").children(
        h.button("Before"),
        Waterfall(h, {
          props: { items: trace },
          view: (waterfall) =>
            waterfall
              .root(h.div)
              .attr("aria-label", "Long trace")
              .children(
                ...spans.map((span) => {
                  const row = { value: span.value }
                  countRender("row")
                  countRender("bar")
                  return waterfall
                    .row(h.div.key(span.value), row)
                    .children(
                      waterfall
                        .rowHeader(h.div, row)
                        .children(
                          span.children
                            ? waterfall.indicator(h.span, row)
                            : null,
                          span.label
                        ),
                      waterfall.cell(h.div, row).children(span.status),
                      waterfall.bar(h.div, row)
                    )
                })
              ),
        }),
        h.button("After")
      ),
  })
}

function mount(root: HTMLElement) {
  mountWhenAsked(root, (target) => void mountEffect(fixture(), target))
}

export { fixture, mount }
