import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { Menubar } from "@ui-sdk/effect/menubar"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const labels = ["Inbox", "Drafts", "Archive"]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Menubar(h, {
      props: { orientation: "vertical" },
      view: (bar) =>
        bar.root(h.div).children(
          ...labels.map((label) =>
            Menu(h, {
              key: label,
              props: { menubar: () => bar.api },
              view: (menu) =>
                contents(h).children(
                  menu.trigger(h.button).children(label),
                  menu.present("content")
                    ? menu
                        .content(h.div)
                        .children(
                          menu
                            .item(h.div.key("open"))
                            .children(`Open ${label}`),
                          menu
                            .item(h.div.key("read"))
                            .children("Mark all as read")
                        )
                    : null
                ),
            })
          )
        ),
    }),
})

export { Example }
