import { Mount, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import {
  type TextEditorAdapter,
  textFieldAdapter,
  type TriggerMenuDataItem,
  TriggerMenu,
} from "@ui-sdk/effect/trigger-menu"
import { Effect, Schema } from "effect"

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
]

let editor: TextEditorAdapter | undefined

const Attach = Mount.make("Attach", {}, (node: HTMLTextAreaElement) =>
  Effect.sync(() => {
    editor = textFieldAdapter(node)
  })
)

const Message = UiSchema.TaggedEnum({ Attached: {} })

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, { Attached: () => $.set(true) }),
  view: (h, attached) =>
    TriggerMenu(h, {
      props: {
        editor: attached ? editor : undefined,
        triggers: [{ char: "@", items: people }],
      },
      view: (menu) =>
        contents(h).children(
          Field(h, {
            key: "field",
            view: (field) =>
              field.root(h.div).children(
                field.label(h.label).children("Notes"),
                field
                  .control(h.textarea)
                  .attr("placeholder", "Type @ to mention someone…")
                  .onMount(Attach().pipe(Mount.map(() => Message.Attached())))
              ),
          }),
          menu.present("content")
            ? menu.content(h.div.key("content")).children(
                menu.list(h.div).children(
                  ...(menu.stateOf("list").items as TriggerMenuDataItem[]).map(
                    (item) =>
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
    }),
})

export { Example }
