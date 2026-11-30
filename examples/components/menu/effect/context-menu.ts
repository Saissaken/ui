import { Html } from "@effect/ui/html"
import { Menu, menuContextTrigger } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const MenuWithContextTrigger = Menu.with(menuContextTrigger)

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    MenuWithContextTrigger(h, {
      onEmit: (event) =>
        event._tag === "Action" ? log(`Chose ${event.args[0]}`) : undefined,
      view: (menu) =>
        contents(h).children(
          menu
            .contextTrigger(h.div)
            .attr("tabindex", "0")
            .children("Right-click or long-press here"),
          menu.present("content")
            ? menu.content(h.div).children(
                menu
                  .item(h.div.key("back"), { value: "back" })
                  .children("Back"),
                menu
                  .item(h.div.key("forward"), {
                    value: "forward",
                    disabled: true,
                  })
                  .children("Forward"),
                menu
                  .item(h.div.key("reload"), { value: "reload" })
                  .children("Reload"),
                menu.separator(h.div.key("separator")),
                menu
                  .item(h.div.key("save"), { value: "save" })
                  .children("Save page as…"),
                menu
                  .item(h.div.key("print"), { value: "print" })
                  .children("Print…")
              )
            : null
        ),
    }),
})

export { Example }
