import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Slider, type SliderOptions } from "@ui-sdk/effect/slider"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Entries = Schema.Array(Schema.Tuple([Schema.String, Schema.String]))

const Message = UiSchema.TaggedEnum({ Submitted: { entries: Entries } })

type Setting = {
  label: string
  props: SliderOptions
  thumbs: ReadonlyArray<string | undefined>
}

const range = <M>(h: Html.H<M>, setting: Setting) =>
  Field(h, {
    key: setting.label,
    view: (field) =>
      field.root(h.div).children(
        Slider(h, {
          props: setting.props,
          view: (slider) =>
            slider.root(h.div).children(
              h.div
                .attr("data-slot", "row")
                .children(
                  field.label(h.label).children(setting.label),
                  slider.value(h.output).children(slider.stateOf("value").text)
                ),
              slider.control(h.div).children(
                slider.track(h.div).children(
                  slider.indicator(h.div),
                  ...setting.thumbs.map((label, index) => {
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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) =>
        $.emit(
          log(
            `Submitted ${entries.map(([name, value]) => `${name}=${value}`).join(", ")}`
          )
        ),
    }),
  view: (h) => {
    const form = h.id("form")
    return h.div.attr("data-slot", "stack").children(
      h.form
        .attrs({ id: form, "data-slot": "stack" })
        .on("submit", ({ entries }) => Message.Submitted({ entries }))
        .children(
          range(h, {
            label: "Price",
            props: {
              name: "price",
              defaultValue: [200, 800],
              max: 1000,
              step: 10,
            },
            thumbs: ["Minimum price", "Maximum price"],
          }),
          range(h, {
            label: "Minimum rating",
            props: { name: "rating", defaultValue: 3, min: 1, max: 5 },
            thumbs: [undefined],
          })
        ),
      range(h, {
        label: "Distance",
        props: {
          name: "distance",
          form,
          defaultValue: 25,
          max: 100,
          step: 5,
          format: { style: "unit", unit: "kilometer" },
        },
        thumbs: [undefined],
      }),
      h.div
        .attr("data-slot", "row")
        .children(
          h.button
            .attrs({ type: "submit", form, "data-variant": "solid" })
            .children("Save"),
          h.button.attrs({ type: "reset", form }).children("Reset")
        )
    )
  },
})

export { Example }
