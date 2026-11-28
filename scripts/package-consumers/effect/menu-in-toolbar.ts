import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Toolbar } from "@ui-sdk/effect/toolbar"
import { Schema } from "effect"

const Message = UiSchema.TaggedEnum({ Chose: { value: Schema.String } })

// A menu trigger that is also a toolbar button, and the menu's action as the
// app's own message. Under `strict`, a part that won't compose fails here.
const App = Html.component({
  name: "App",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "",
  update: ($, message) => $.set(message.value),
  view: (h, chosen) =>
    Toolbar(h, {
      view: (toolbar) =>
        toolbar.root(h.div).children(
          Menu(h, {
            key: "font",
            onEmit: (event) =>
              event._tag === "Action"
                ? Message.Chose({ value: event.args[0] })
                : undefined,
            view: (menu) =>
              contents(h).children(
                menu
                  .trigger(toolbar.button(h.button, { id: "font" }))
                  .children(chosen || "Font"),
                menu.present("content")
                  ? menu
                      .content(h.div)
                      .children(
                        menu.item(h.div.key("serif"), { value: "serif" })
                      )
                  : null
              ),
          })
        ),
    }),
})

export { App }
