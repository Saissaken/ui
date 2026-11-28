import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"

const thumb = { index: 0, id: "0" }

const channels = [
  { label: "Bass", value: 50 },
  { label: "Treble", value: 25 },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "row").children(
      ...channels.map((channel) =>
        Field(h, {
          key: channel.label,
          view: (field) =>
            field.root(h.div).children(
              Slider(h, {
                props: { orientation: "vertical", defaultValue: channel.value },
                view: (slider) =>
                  slider
                    .root(h.div)
                    .children(
                      slider
                        .control(h.div)
                        .children(
                          slider
                            .track(h.div)
                            .children(
                              slider.indicator(h.div),
                              slider
                                .thumb(h.div, thumb)
                                .children(slider.thumbInput(h.input, thumb))
                            )
                        ),
                      slider.input(h.input)
                    ),
              }),
              field.label(h.label).children(channel.label)
            ),
        })
      )
    ),
})

export { Example }
