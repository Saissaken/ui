import { Html } from "@effect/ui/html"
import { Drawer } from "@ui-sdk/effect/drawer"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { contents } from "@ui-sdk/effect/primitive"
import { Textarea } from "@ui-sdk/effect/textarea"
import { Schema } from "effect"

const messages = [
  { from: "Inès", text: "The proofs are back from the printer." },
  { from: "Kofi", text: "Lunch on Thursday?" },
  { from: "Wren", text: "Pushed the fix for the release build." },
  { from: "Tomasz", text: "Can you review the launch checklist?" },
]

const outlet = {
  keyframes: { scale: [1, 0.94], borderRadius: ["0px", "24px"] },
}

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Drawer(h, {
      view: (drawer) => {
        const panel = drawer.content(h.div).children(
          h.div.attrs({ "data-slot": "grip", "aria-hidden": "true" }),
          h.div
            .attr("data-slot", "stack")
            .children(
              drawer.title(h.h2).children("New message"),
              drawer
                .description(h.p)
                .children("Write a quick note to the team.")
            ),
          Field(h, {
            key: "to",
            view: (field) =>
              field.root(h.div).children(
                field.label(h.label).children("To"),
                Input(h, {
                  props: { defaultValue: "Design team" },
                  view: (input) => input.root(field.control(h.input)),
                })
              ),
          }),
          Field(h, {
            key: "message",
            view: (field) =>
              field.root(h.div).children(
                field.label(h.label).children("Message"),
                Textarea(h, {
                  view: (textarea) =>
                    textarea
                      .root(field.control(h.textarea))
                      .attr("placeholder", "What's new?"),
                })
              ),
          }),
          h.div
            .attr("data-slot", "stack")
            .children(
              drawer
                .close(h.button, { value: "send" })
                .attr("data-variant", "solid")
                .children("Send")
            )
        )
        return contents(h).children(
          h.div.children(
            drawer
              .outlet(h.div, outlet)
              .children(
                h.div
                  .attr("data-slot", "row")
                  .children(
                    h.span.children("Inbox"),
                    drawer
                      .trigger(h.button)
                      .attr("data-variant", "solid")
                      .children("Compose")
                  ),
                h.ul
                  .attr("data-slot", "list")
                  .children(
                    ...messages.map((message) =>
                      h.li
                        .key(message.from)
                        .children(
                          h.div.children(message.from),
                          h.div.attr("data-slot", "hint").children(message.text)
                        )
                    )
                  )
              )
          ),
          drawer.present("backdrop") ? drawer.backdrop(h.div) : null,
          drawer.present("content")
            ? drawer.present("viewport")
              ? drawer.viewport(h.div).children(panel)
              : panel
            : null
        )
      },
    }),
})

export { Example }
