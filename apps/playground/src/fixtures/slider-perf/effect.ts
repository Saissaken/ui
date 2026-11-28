import { Html } from "@effect/ui/html"
import { Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"
import { countRender, perfSize, perfThumbs } from "tests/fixtures/perf.ts"
import { mountEffect } from "../../effect/mount"

// A slider with N thumbs for the counts specs. Every other thumb reads its
// value as it renders, so specs can tell plain thumbs' renders from watched
// ones. The last thumb is a watched one. The slider's view builds every part
// together, so each part counts every time the view runs.
function fixture() {
  const values = perfThumbs(perfSize())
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
        Slider(h, {
          props: { defaultValue: values, max: 1000 },
          view: (slider) => {
            countRender("indicator")
            return slider.root(h.div).children(
              slider
                .control(h.div)
                .class("slider-control is-wide")
                .children(
                  slider
                    .track(h.div)
                    .class("slider-track")
                    .children(
                      slider.indicator(h.div).class("slider-indicator"),
                      ...values.map((_, index) => {
                        const thumb = { index, id: String(index) }
                        const input = slider
                          .thumbInput(h.input, thumb)
                          .attr("aria-label", `Thumb ${index + 1}`)
                        if (index % 2) {
                          countRender("watched")
                          return slider
                            .thumb(h.div.key(String(index)), thumb)
                            .class("slider-thumb")
                            .attr(
                              "data-value",
                              String(slider.stateOf("thumb", thumb).thumbValue)
                            )
                            .children(input)
                        }
                        countRender("plain")
                        return slider
                          .thumb(h.div.key(String(index)), thumb)
                          .class("slider-thumb")
                          .children(input)
                      })
                    )
                ),
              slider.input(h.input)
            )
          },
        }),
        h.button("After")
      ),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
