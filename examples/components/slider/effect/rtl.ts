import { Html } from "@effect/ui/html"
import { Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"

const labels = ["الحد الأدنى", "الحد الأقصى"]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attrs({ dir: "rtl", "data-slot": "stack" }).children(
      Slider(h, {
        props: { defaultValue: [20, 60], locale: "ar-EG" },
        view: (slider) =>
          slider
            .root(h.div)
            .attr("aria-label", "نطاق السعر")
            .children(
              h.div
                .attr("data-slot", "row")
                .children(
                  h.span.attr("data-slot", "label").children("نطاق السعر"),
                  slider.value(h.output).children(slider.stateOf("value").text)
                ),
              slider.control(h.div).children(
                slider.track(h.div).children(
                  slider.indicator(h.div),
                  ...labels.map((label, index) => {
                    const thumb = { index, id: String(index) }
                    return slider
                      .thumb(h.div.key(String(index)), thumb)
                      .children(
                        slider
                          .thumbInput(h.input, thumb)
                          .attr("aria-label", label)
                      )
                  })
                )
              ),
              slider.input(h.input)
            ),
      })
    ),
})

export { Example }
