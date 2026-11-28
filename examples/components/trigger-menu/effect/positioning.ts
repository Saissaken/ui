import { Mount, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import {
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

let field: HTMLElement | undefined

const Capture = Mount.make("Capture", {}, (node: HTMLElement) =>
  Effect.sync(() => {
    field = node
  })
)

const Message = UiSchema.TaggedEnum({ Mounted: {} })

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, { Mounted: () => $.set(true) }),
  view: (h, mounted) =>
    TriggerMenu(h, {
      props: { triggers: [{ char: "@", items: people }] },
      view: (menu) => {
        const placement = {
          side: "top",
          align: "start",
          sideOffset: 8,
          alignOffset: -5,
          collisionPadding: 16,
          anchor: mounted ? field : undefined,
          container: mounted ? field : undefined,
          keepMounted: true,
        } as const
        return contents(h).children(
          Field(h, {
            key: "field",
            view: (parts) =>
              parts
                .root(h.div)
                .onMount(Capture().pipe(Mount.map(() => Message.Mounted())))
                .children(
                  parts.label(h.label).children("Comment"),
                  menu
                    .input(parts.control(h.textarea))
                    .attr("placeholder", "Type @ to mention someone…")
                ),
          }),
          menu.present("content", placement)
            ? menu.content(h.div.key("content"), placement).children(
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
        )
      },
    }),
})

export { Example }
