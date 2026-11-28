import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { NumberInput } from "@ui-sdk/effect/number-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const ScrubIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "m18 8 4 4-4 4"),
    h.path.attr("d", "M2 12h20"),
    h.path.attr("d", "m6 8-4 4 4 4")
  )

const MinusIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"))

const PlusIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"), h.path.attr("d", "M12 5v14"))

const Message = UiSchema.TaggedEnum({
  Committed: { value: Schema.NullOr(Schema.Number) },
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
      Committed: ({ value }) => $.emit(log(`Quantity ${value ?? "empty"}`)),
    }),
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          NumberInput(h, {
            props: { defaultValue: 1, min: 1 },
            onEmit: (event) =>
              event._tag === "ValueCommit"
                ? Message.Committed({ value: event.args[0] })
                : undefined,
            view: (input) =>
              input
                .root(h.div)
                .children(
                  input
                    .scrubArea(h.span, { pixelsPerStep: 4 })
                    .children(
                      field.label(h.label).children("Quantity"),
                      input.present("scrub-area-cursor")
                        ? input.scrubAreaCursor(h.span).children(ScrubIcon(h))
                        : null
                    ),
                  input
                    .group(h.div)
                    .children(
                      input
                        .decrement(h.button)
                        .attr("aria-label", "Decrease")
                        .children(MinusIcon(h)),
                      input.control(h.input),
                      input
                        .increment(h.button)
                        .attr("aria-label", "Increase")
                        .children(PlusIcon(h))
                    ),
                  input.hiddenInput(h.input)
                ),
          })
        ),
    }),
})

export { Example }
