import { Html } from "@effect/ui/html"
import { Drawer } from "@ui-sdk/effect/drawer"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const links = ["الرئيسية", "الطلبات", "المنتجات", "العملاء", "الإعدادات"]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      Drawer(h, {
        props: { side: "start" },
        view: (drawer) => {
          const panel = drawer
            .content(h.div)
            .children(
              h.div
                .attr("data-slot", "stack")
                .children(
                  drawer.title(h.h2).children("القائمة"),
                  drawer
                    .description(h.p)
                    .children("اسحبها نحو حافتها لإغلاقها.")
                ),
              h.nav
                .attr("aria-label", "الأقسام")
                .children(
                  h.ul.children(
                    ...links.map((link) =>
                      h.li
                        .key(link)
                        .children(
                          h.a.attr("href", "https://example.com").children(link)
                        )
                    )
                  )
                ),
              drawer
                .close(h.button)
                .attr("data-variant", "solid")
                .children("إغلاق")
            )
          return contents(h).children(
            drawer.trigger(h.button).children("القائمة"),
            drawer.present("backdrop") ? drawer.backdrop(h.div) : null,
            drawer.present("content")
              ? drawer.present("viewport")
                ? drawer.viewport(h.div).children(panel)
                : panel
              : null
          )
        },
      })
    ),
})

export { Example }
