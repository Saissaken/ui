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

const shares = ["البريد الإلكتروني", "الرسائل"]
const edits = ["تراجع", "إعادة"]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      Menubar(h, {
        view: (bar) =>
          bar.root(h.div).children(
            Menu(h, {
              key: "file",
              props: { menubar: () => bar.api },
              view: (menu) =>
                contents(h).children(
                  menu.trigger(h.button).children("ملف"),
                  menu.present("content")
                    ? menu.content(h.div).children(
                        menu
                          .item(h.div.key("new-tab"))
                          .children("علامة تبويب جديدة"),
                        Menu(h, {
                          key: "share",
                          props: { parent: menu.api },
                          view: (sub) =>
                            contents(h).children(
                              sub.trigger(h.div).children("مشاركة", chevron(h)),
                              sub.present("content")
                                ? sub
                                    .content(h.div)
                                    .children(
                                      ...shares.map((label) =>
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
            }),
            Menu(h, {
              key: "edit",
              props: { menubar: () => bar.api },
              view: (menu) =>
                contents(h).children(
                  menu.trigger(h.button).children("تحرير"),
                  menu.present("content")
                    ? menu
                        .content(h.div)
                        .children(
                          ...edits.map((label) =>
                            menu.item(h.div.key(label)).children(label)
                          )
                        )
                    : null
                ),
            })
          ),
      })
    ),
})

export { Example }
