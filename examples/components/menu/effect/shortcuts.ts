import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { formatShortcut } from "@ui-sdk/effect/shortcuts"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const sections = [
  [
    { value: "new-tab", label: "New tab", shortcut: "mod+t" },
    { value: "new-window", label: "New window", shortcut: "mod+n" },
    { value: "open", label: "Open…", shortcut: "mod+o" },
  ],
  [
    { value: "save", label: "Save", shortcut: "mod+s" },
    { value: "save-as", label: "Save as…", shortcut: "mod+shift+s" },
  ],
  [{ value: "print", label: "Print…", shortcut: "mod+p" }],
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
          menu.trigger(h.button).children("File"),
          menu.present("content")
            ? menu.content(h.div).children(
                ...sections.flatMap((items, index) => [
                  index > 0
                    ? menu.separator(h.div.key(`separator-${index}`))
                    : null,
                  ...items.map((item) =>
                    menu
                      .item(h.div.key(item.value), {
                        value: item.value,
                        shortcut: item.shortcut,
                      })
                      .children(
                        item.label,
                        menu
                          .shortcut(h.span)
                          .children(
                            formatShortcut(item.shortcut, menu.state.apple)
                          )
                      )
                  ),
                ])
              )
            : null
        ),
    }),
})

export { Example }
