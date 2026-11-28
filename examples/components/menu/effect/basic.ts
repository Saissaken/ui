import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const groups = [
  {
    id: "project",
    label: "Project",
    items: [
      { value: "overview", label: "Overview" },
      { value: "members", label: "Members" },
      { value: "settings", label: "Settings" },
    ],
  },
  {
    id: "help",
    label: "Help",
    items: [
      { value: "docs", label: "Documentation" },
      { value: "feedback", label: "Send feedback" },
    ],
  },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    Menu(h, {
      onEmit: (event) =>
        event._tag === "Action" ? log(`Chose ${event.args[0]}`) : undefined,
      view: (menu) =>
        contents(h).children(
          menu.trigger(h.button).children("Open Menu"),
          menu.present("content")
            ? menu
                .content(h.div)
                .children(
                  ...groups.flatMap((group, index) => [
                    index > 0
                      ? menu.separator(h.div.key(`separator-${group.id}`))
                      : null,
                    menu
                      .group(h.div.key(group.id), { id: group.id })
                      .children(
                        menu
                          .groupLabel(h.div, { id: group.id, group: group.id })
                          .children(group.label),
                        ...group.items.map((item) =>
                          menu
                            .item(h.div.key(item.value), { value: item.value })
                            .children(item.label)
                        )
                      ),
                  ])
                )
            : null
        ),
    }),
})

export { Example }
