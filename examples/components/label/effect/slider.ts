import { Html } from "@effect/ui/html"
import { Label } from "@ui-sdk/effect/label"
import { Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"

const thumb = { index: 0 }

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Slider(h, {
      props: { defaultValue: 75 },
      view: (slider) =>
        slider
          .root(h.div)
          .attr("id", "volume")
          .children(
            h.div.attr("data-slot", "row").children(
              Label(h, {
                view: (label) =>
                  label.root(h.label).attr("for", "volume").children("Volume"),
              }),
              slider.value(h.span).children(slider.stateOf("value").text)
            ),
            slider
              .control(h.div)
              .children(
                slider
                  .track(h.div)
                  .children(
                    slider.indicator(h.div),
                    slider
                      .thumb(h.span, thumb)
                      .children(slider.thumbInput(h.input, thumb))
                  )
              ),
            slider.input(h.input)
          ),
    }),
})

export { Example }
