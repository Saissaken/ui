import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { Menubar } from "@ui-sdk/effect/menubar"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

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

const menus = [
  {
    trigger: "File",
    item: "New File",
    sub: { trigger: "Share", items: ["Email link", "Messages"] },
  },
  {
    trigger: "Edit",
    item: "Undo",
    sub: { trigger: "Find", items: ["Find…", "Find Next"] },
  },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Menubar(h, {
      view: (bar) =>
        bar.root(h.div).children(
          ...menus.map((entry) =>
            Menu(h, {
              key: entry.trigger,
              props: { menubar: () => bar.api },
              view: (menu) =>
                contents(h).children(
                  menu.trigger(h.button).children(entry.trigger),
                  menu.present("content")
                    ? menu.content(h.div).children(
                        menu.item(h.div.key("item")).children(entry.item),
                        Menu(h, {
                          key: entry.sub.trigger,
                          props: { parent: menu.api },
                          view: (sub) =>
                            contents(h).children(
                              sub
                                .trigger(h.div)
                                .children(entry.sub.trigger, chevron(h)),
                              sub.present("content")
                                ? sub
                                    .content(h.div)
                                    .children(
                                      ...entry.sub.items.map((label) =>
                                        sub
                                          .item(h.div.key(label))
                                          .children(label)
                                      )
                                    )
                                : null
                            ),
                        })
                      )
                    : null
                ),
            })
          )
        ),
    }),
})

export { Example }
