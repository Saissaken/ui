import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import {
  createTriggerMenuController,
  type TriggerMenuDataItem,
  TriggerMenu,
} from "@ui-sdk/effect/trigger-menu"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
]

const mentions = createTriggerMenuController()

const Message = UiSchema.TaggedEnum({
  Mentioned: {},
  Closed: { reason: Schema.String },
})

const OpenMention = Command.make("OpenMention", { args: {} }, () =>
  Effect.promise(() => mentions.open({ trigger: "@" })).pipe(
    Effect.map((closed) => Message.Closed({ reason: closed.reason }))
  )
)

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Mentioned: () => $.run(OpenMention.make({})),
      Closed: ({ reason }) => $.emit(log(`Closed (${reason})`)),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("mousedown", () => undefined, { preventDefault: "always" })
          .on("click", () => Message.Mentioned())
          .children("Mention"),
        h.button
          .attr("type", "button")
          .on("mousedown", () => undefined, { preventDefault: "always" })
          .on("click", () => {
            mentions.insert(
              new Date().toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
              })
            )
            return undefined
          })
          .children("Insert Date")
      ),
      TriggerMenu(h, {
        props: {
          controller: mentions,
          triggers: [{ char: "@", items: people }],
        },
        view: (menu) =>
          contents(h).children(
            Field(h, {
              key: "field",
              view: (field) =>
                field
                  .root(h.div)
                  .children(
                    field.label(h.label).children("Message"),
                    menu
                      .input(field.control(h.textarea))
                      .attr("placeholder", "Write a message…")
                  ),
            }),
            menu.present("content")
              ? menu.content(h.div.key("content")).children(
                  menu.list(h.div).children(
                    ...(
                      menu.stateOf("list").items as TriggerMenuDataItem[]
                    ).map((item) =>
                      menu
                        .item(h.div.key(item.value), {
                          value: item.value,
                          label: item.label,
                        })
                        .children(item.label)
                    )
                  )
                )
              : null
          ),
      })
    ),
})

export { Example }
