import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { createSliderController, Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import { classes as c } from "./classes"
import { renderShell, type Log } from "./shell"
import {
  describe,
  formats,
  thumbLabel,
  thumbsOf,
  type Variant,
} from "./variants"

type Message = typeof FixtureMessage.Type
type H = Html.H<Message>

const SliderValue = Schema.Union([Schema.Number, Schema.Array(Schema.Number)])

const FixtureMessage = UiSchema.TaggedEnum({
  Set: { value: SliderValue },
})

// One component per card, made with the card's variant and log.
function fixture(variant: Variant, log: Log) {
  const options = (variant.options ?? {}) as Record<string, any>
  const controller = createSliderController()
  const { defaultValue, ...rest } = options

  // The slider, its controlled value and its preset buttons.
  const control = (h: H, value: number | number[]): View.Children<Message> => [
    Slider(h, {
      props: {
        ...rest,
        ...(variant.controlled ? { value } : { defaultValue }),
        format: variant.format && formats[variant.format],
        form: variant.place === "outside" ? variant.id : undefined,
        controller: variant.controller ? controller : undefined,
        onValueChange: (next, details) =>
          log.change(
            `${describe(next)} (${details.reason}, thumb ${details.thumb})`
          ),
        onValueCommit: (next, details) =>
          log.commit(`${describe(next)} (${details.reason})`),
      },
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? FixtureMessage.Set({ value: event.args[0] })
          : undefined,
      view: (slider) =>
        slider
          .root(h.div)
          .class(c.root)
          .children(
            slider
              .value(h.output)
              .class(c.value)
              .children(
                variant.custom
                  ? `Between ${slider.stateOf("value").text}`
                  : slider.stateOf("value").text
              ),
            slider
              .control(h.div)
              .class(c.control)
              .children(
                slider
                  .track(h.div)
                  .class(c.track)
                  .children(
                    slider.indicator(h.div).class(c.indicator),
                    ...Array.from({ length: thumbsOf(variant) }, (_, index) => {
                      const thumb = { index, id: String(index) }
                      return slider
                        .thumb(h.div.key(String(index)), thumb)
                        .class(c.thumb)
                        .children(
                          variant.custom
                            ? h.span
                                .class(c.bubble)
                                .children(
                                  String(
                                    slider.stateOf("thumb", thumb).thumbValue
                                  )
                                )
                            : null,
                          slider
                            .thumbInput(h.input, thumb)
                            .attr("aria-label", thumbLabel(variant, index))
                        )
                    })
                  )
              ),
            slider.input(h.input)
          ),
    }),
    variant.controlled
      ? h.span.class(c.description).children(`value: ${describe(value)}`)
      : null,
    variant.presets
      ? h.div.class(c.row).children(
          ...variant.presets.map((preset) =>
            h.button
              .key(describe(preset))
              .attr("type", "button")
              .class(c.button)
              .on("click", () => {
                if (variant.controller) {
                  controller.setValue(preset)
                  return undefined
                }
                return FixtureMessage.Set({ value: preset })
              })
              .children(`Set ${describe(preset)}`)
          ),
          variant.controller
            ? h.button
                .attr("type", "button")
                .class(c.button)
                .on("click", () => {
                  controller.focus(thumbsOf(variant) - 1)
                  return undefined
                })
                .children("Focus last thumb")
            : null
        )
      : null,
  ]

  return Html.component({
    name: "Card",
    model: SliderValue,
    message: FixtureMessage,
  }).make({
    init: () => options.defaultValue ?? 0,
    update: (_$, message) =>
      FixtureMessage.match(message, { Set: ({ value }) => value }),
    view: (h, model) => {
      const value = model as number | number[]
      let body: View.Content<Message, any> =
        variant.place === "field"
          ? Field(h, {
              props: { name: "level" },
              view: (field) =>
                field
                  .root(h.div)
                  .class(c.form)
                  .children(
                    field.label(h.label).class(c.label).children("Level"),
                    ...control(h, value),
                    field
                      .description(h.p)
                      .class(c.description)
                      .children("Where the level sits.")
                  ),
            })
          : contents(h).children(...control(h, value))
      if (variant.place === "fieldset") {
        body = h.fieldset.attr("disabled", "").children(body)
      }
      if (variant.place === "rtl") {
        body = h.div.attr("dir", "rtl").children(body)
      }
      if (variant.place === "transformed") {
        body = h.div.class(c.transformed).children(body)
      }
      const buttons = h.div
        .class(c.row)
        .children(
          h.button.class(c.button).children("Save"),
          h.button.attr("type", "reset").class(c.button).children("Reset")
        )
      if (variant.place === "outside") {
        return contents(h).children(
          h.form.attr("id", variant.id).class(c.form).children(buttons),
          body
        )
      }
      return h.form.attr("id", variant.id).class(c.form).children(body, buttons)
    },
  })
}

function mount(root: HTMLElement) {
  // The shell names React, Vue and web components only, so its framework
  // links leave Effect out, and the title is set after it.
  renderShell(root, "effect" as never, (slot, variant, log) => {
    void mountEffect(fixture(variant, log), slot)
  })
  document.title = "Slider kitchen sink · Effect"
}

export { fixture, mount }
