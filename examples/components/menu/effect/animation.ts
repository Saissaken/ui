import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const chevron = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attr("d", "m9 18 6-6-6-6"))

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
      onEmit: (event) => {
        switch (event._tag) {
          case "OpenChange":
            return log(event.args[0] ? "Opening" : "Closing")
          case "OpenChangeComplete":
            return log(event.args[0] ? "Finished opening" : "Finished closing")
          default:
            return undefined
        }
      },
      view: (menu) =>
        contents(h).children(
          menu.trigger(h.button).children("Animated"),
          menu.present("content", { keepMounted: true })
            ? menu.content(h.div, { keepMounted: true }).children(
                menu.item(h.div.key("back")).children("Back"),
                menu.item(h.div.key("forward")).children("Forward"),
                menu.item(h.div.key("reload")).children("Reload"),
                menu.separator(h.div.key("separator")),
                Menu(h, {
                  key: "more",
                  props: { parent: menu.api },
                  view: (sub) =>
                    contents(h).children(
                      sub.trigger(h.div).children("More tools", chevron(h)),
                      sub.present("content")
                        ? sub
                            .content(h.div)
                            .children(
                              sub
                                .item(h.div.key("save"))
                                .children("Save page as…"),
                              sub
                                .item(h.div.key("devtools"))
                                .children("Developer tools")
                            )
                        : null
                    ),
                })
              )
            : null
        ),
    }),
})

export { Example }
