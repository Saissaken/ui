import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import {
  type TriggerDefinition,
  type TriggerMenuData,
  type TriggerMenuDataItem,
  TriggerMenu,
} from "@ui-sdk/effect/trigger-menu"
import { Schema } from "effect"

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
]

const commands = ["away", "remind", "search", "status"]

const channels = [
  "announcements",
  "design",
  "design-reviews",
  "engineering",
  "general",
  "launches",
  "support",
]

function searchChannels(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(
      () =>
        resolve(
          channels.filter((channel) => channel.includes(query.toLowerCase()))
        ),
      400
    )
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

const triggers: TriggerDefinition[] = [
  { char: "@", items: people },
  { char: "/", boundary: "start", items: commands },
  { char: "#", items: searchChannels },
]

const itemsOf = (data: TriggerMenuData<unknown>) =>
  data.flatMap((entry): TriggerMenuDataItem[] =>
    typeof entry === "string"
      ? [{ value: entry, label: entry }]
      : "value" in entry
        ? [entry as TriggerMenuDataItem]
        : []
  )

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    TriggerMenu(h, {
      props: { triggers },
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
                    .attr("placeholder", "Type @, / or #…")
                ),
          }),
          menu.present("content")
            ? menu.content(h.div.key("content")).children(
                menu.list(h.div).children(
                  ...itemsOf(menu.stateOf("list").items).map((item) =>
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
