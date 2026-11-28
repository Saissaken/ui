import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import {
  type TriggerMenuDataItem,
  TriggerMenu,
} from "@ui-sdk/effect/trigger-menu"
import { Schema } from "effect"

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
  return new Promise<{ value: string; label: string }[]>((resolve, reject) => {
    const timer = setTimeout(
      () =>
        resolve(
          channels
            .filter((channel) => channel.includes(query.toLowerCase()))
            .map((channel) => ({ value: channel, label: channel }))
        ),
      600
    )
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    TriggerMenu(h, {
      props: {
        triggers: [{ char: "#", type: "channel", items: searchChannels }],
      },
      view: (menu) => {
        const status = menu.stateOf("status")
        const empty = menu.stateOf("empty")
        return contents(h).children(
          Field(h, {
            key: "field",
            view: (field) =>
              field
                .root(h.div)
                .children(
                  field.label(h.label).children("Message"),
                  menu
                    .input(field.control(h.textarea))
                    .attr("placeholder", "Type # to link a channel…")
                ),
          }),
          menu.present("content")
            ? menu.content(h.div.key("content")).children(
                menu
                  .status(h.div)
                  .children(
                    status.loading
                      ? "Loading channels…"
                      : status.count
                        ? `${status.count} ${status.count === 1 ? "channel" : "channels"}`
                        : ""
                  ),
                menu
                  .empty(h.div)
                  .children(
                    empty.empty && !empty.loading
                      ? `No channels match “${empty.query}”`
                      : null
                  ),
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
