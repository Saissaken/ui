import { Html } from "effect/ui/html"
import { Menu, menuArrow } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const MenuWithArrow = Menu.with(menuArrow)

const items = [
  { value: "copy", label: "Copy link" },
  { value: "email", label: "Send by email" },
  { value: "embed", label: "Embed" },
]

const placement = { sideOffset: 10 }

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    MenuWithArrow(h, {
      onEmit: (event) =>
        event._tag === "Action" ? log(`Chose ${event.args[0]}`) : undefined,
      view: (menu) =>
        contents(h).children(
          menu.trigger(h.button).children("Share"),
          menu.present("content", placement)
            ? menu
                .content(h.div, placement)
                .children(
                  menu.present("arrow") ? menu.arrow(h.div) : null,
                  ...items.map((item) =>
                    menu
                      .item(h.div.key(item.value), { value: item.value })
                      .children(item.label)
                  )
                )
            : null
        ),
    }),
})

export { Example }
