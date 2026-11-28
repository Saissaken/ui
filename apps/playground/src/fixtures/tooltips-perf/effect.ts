import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Schema } from "effect"
import { countRender, mountWhenAsked, perfSize } from "tests/fixtures/perf.ts"
import { mountEffect } from "../../effect/mount"

// N tooltip triggers in a row, like a toolbar of icon buttons, for the counts
// specs. Keyboard focus opens a tooltip at once, so Tab shows each in turn.
// Triggers and contents count their renders, so specs can tell what a focus
// move rendered. A tooltip's view builds its trigger and its content together,
// so each counts every time its tooltip's view runs.
function fixture() {
  const tips = Array.from({ length: perfSize() }, (_, index) => index + 1)
  return Html.component({
    name: "Fixture",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      h.div
        .class("fixture tooltip-page")
        .style({ flexWrap: "wrap" })
        .children(
          h.button("Before"),
          ...tips.map((tip) =>
            h.div
              .key(String(tip))
              .class("tooltip-row")
              .children(
                Tooltip(h, {
                  key: String(tip),
                  props: { delay: 0 },
                  view: (tooltip) => {
                    countRender("trigger")
                    const shown = tooltip.present("content")
                    if (shown) {
                      countRender("tooltip")
                    }
                    return contents(h).children(
                      tooltip
                        .trigger(h.button)
                        .class("tooltip-trigger")
                        .children(`Tip ${tip}`),
                      shown
                        ? tooltip
                            .content(h.div)
                            .class("tooltip")
                            .children(`Hint ${tip}`)
                        : null
                    )
                  },
                })
              )
          ),
          h.button("After")
        ),
  })
}

function mount(root: HTMLElement) {
  let mounted: Promise<void> | undefined
  mountWhenAsked(root, (target) => {
    mounted = mountEffect(fixture(), target)
  })
  return mounted
}

export { fixture, mount }
