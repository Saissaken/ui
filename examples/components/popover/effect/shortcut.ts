import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const trigger = { shortcut: "mod+i" }

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Popover(h, {
      view: (popover) =>
        contents(h).children(
          popover
            .trigger(h.button, trigger)
            .children(
              "Invite",
              popover
                .shortcut(h.span, trigger)
                .children(popover.stateOf("shortcut", trigger).text)
            ),
          popover.present("content")
            ? popover.content(h.div).children(
                popover.title(h.h2).children("Invite people"),
                popover
                  .description(h.p)
                  .children("They'll get an email with a link to join."),
                Field(h, {
                  view: (field) =>
                    field.root(h.div).children(
                      field.label(h.label).children("Email"),
                      Input(h, {
                        view: (input) =>
                          input.root(field.control(h.input)).attrs({
                            type: "email",
                            placeholder: "wren@example.com",
                          }),
                      })
                    ),
                }),
                h.div
                  .attr("data-slot", "row")
                  .children(
                    popover.close(h.button).children("Cancel"),
                    popover
                      .close(h.button)
                      .attr("data-variant", "solid")
                      .children("Send Invite")
                  )
              )
            : null
        ),
    }),
})

export { Example }
