import { Html } from "@effect/ui/html"
import { Resizable } from "@ui-sdk/effect/resizable"
import { Schema } from "effect"
import { countRender, perfItems, perfSize } from "tests/fixtures/perf.ts"
import { mountEffect } from "../../effect/mount"

// A group of N panels for the counts specs. The first two take a quarter each
// and the rest share the other half, so the first handle has room to move.
// Every other panel shows its size, so specs can tell plain panels' renders
// from watched ones. The second panel, which the first handle resizes, is a
// watched one. The group's view builds every panel and handle together, so
// each counts every time that view runs.
function fixture() {
  const panels = perfItems(perfSize())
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
        Resizable(h, {
          view: (group) =>
            group
              .root(h.div)
              .class("resizable-perf")
              .children(
                ...panels.flatMap((panel, index) => {
                  const props = {
                    id: panel.value,
                    defaultSize: index < 2 ? 25 : undefined,
                  }
                  const watched = index % 2 === 1
                  countRender(watched ? "watched" : "plain")
                  const element = group
                    .panel(h.div.key(panel.value), props)
                    .class("resizable-panel")
                    .children(panel.label)
                  return [
                    index > 0
                      ? (countRender("handle"),
                        group
                          .handle(h.div.key(`handle-${index}`), {
                            // Handles take an id of their own, as the other
                            // adapters make one for each part.
                            id: h.id("handle", index),
                          })
                          .class("resizable-perf-handle")
                          .attr("aria-label", `Handle ${index}`))
                      : null,
                    watched
                      ? element.attr(
                          "data-size",
                          String(Math.round(group.stateOf("panel", props).size))
                        )
                      : element,
                  ]
                })
              ),
        }),
        h.button("After")
      ),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
