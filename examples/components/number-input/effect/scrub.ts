import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { NumberInput } from "@ui-sdk/effect/number-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const ScrubIcon = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(
      h.path.attr("d", "m18 8 4 4-4 4"),
      h.path.attr("d", "M2 12h20"),
      h.path.attr("d", "m6 8-4 4 4 4")
    )

const fields = [
  { label: "X position", handle: "X", defaultValue: 120 },
  { label: "Y position", handle: "Y", defaultValue: 48 },
  { label: "Width", handle: "W", defaultValue: 320, min: 0 },
  { label: "Height", handle: "H", defaultValue: 240, min: 0 },
]

const Message = UiSchema.TaggedEnum({
  Committed: { label: Schema.String, value: Schema.NullOr(Schema.Number) },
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
      Committed: ({ label, value }) =>
        $.emit(log(`${label} ${value ?? "empty"}`)),
    }),
  view: (h) => {
    const title = h.id("title")
    return h.div
      .attrs({ "data-slot": "card", role: "group", "aria-labelledby": title })
      .children(
        h.h3.id(title).children("Frame"),
        h.div.attr("data-slot", "grid").children(
          ...fields.map(({ label, handle, ...options }) =>
            NumberInput(h, {
              key: label,
              props: options,
              onEmit: (event) =>
                event._tag === "ValueCommit"
                  ? Message.Committed({ label, value: event.args[0] })
                  : undefined,
              view: (input) =>
                input
                  .root(h.div)
                  .children(
                    input
                      .group(h.div)
                      .children(
                        input
                          .scrubArea(h.span, { pixelsPerStep: 1 })
                          .children(
                            h.span.attr("aria-hidden", "true").children(handle),
                            input.present("scrub-area-cursor")
                              ? input
                                  .scrubAreaCursor(h.span)
                                  .children(ScrubIcon(h))
                              : null
                          ),
                        input.control(h.input).attr("aria-label", label)
                      ),
                    input.hiddenInput(h.input)
                  ),
            })
          )
        )
      )
  },
})

export { Example }
