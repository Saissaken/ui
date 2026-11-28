import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Switch } from "@ui-sdk/effect/switch"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Entries = Schema.Array(Schema.Tuple([Schema.String, Schema.String]))

const Message = UiSchema.TaggedEnum({ Submitted: { entries: Entries } })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) => {
        const value = entries.find(([name]) => name === "two-factor")?.[1]
        return $.emit(log(`Submitted two-factor=${String(value ?? null)}`))
      },
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        Field(h, {
          view: (field) =>
            field.root(h.div).children(
              h.div.attr("data-slot", "row").children(
                h.div
                  .attr("data-slot", "stack")
                  .children(
                    field.label(h.label).children("Two-factor authentication"),
                    field
                      .description(h.p)
                      .children("Required for admins of this workspace.")
                  ),
                Switch(h, {
                  props: { name: "two-factor", required: true },
                  view: (control) =>
                    contents(h).children(
                      control.root(h.button).children(control.thumb(h.span)),
                      control.input(h.input)
                    ),
                })
              ),
              field.present("error", { match: "valueMissing" })
                ? field
                    .error(h.div, { match: "valueMissing" })
                    .children("Turn this on to continue.")
                : null
            ),
        }),
        h.div
          .attr("data-slot", "row")
          .children(
            h.button
              .attrs({ type: "submit", "data-variant": "solid" })
              .children("Continue")
          )
      ),
})

export { Example }
