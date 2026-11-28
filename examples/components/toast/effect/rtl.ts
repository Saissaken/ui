import { Html } from "@effect/ui/html"
import { createToaster, ToastRegion } from "@ui-sdk/effect/toast"
import { Schema } from "effect"

const toast = createToaster()

const show = (open: () => unknown) => () => {
  open()
  return undefined
}

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      h.button
        .on(
          "click",
          show(() =>
            toast("تم إنشاء الحدث", {
              description: "الأحد 3 ديسمبر الساعة 9:00 صباحًا",
            })
          )
        )
        .children("إظهار الإشعار"),
      ToastRegion(h, {
        props: { toaster: toast },
        view: (region) =>
          region.region(h.section).children(
            region.list(h.ol).children(
              ...region.stateOf("region").toasts.map(({ toast: item }) => {
                const part = { id: item.id }
                return region
                  .root(h.li.key(item.id), part)
                  .children(
                    h.div
                      .attr("data-slot", "stack")
                      .children(
                        item.title != null
                          ? region
                              .title(h.div, part)
                              .children(String(item.title))
                          : null,
                        item.description != null
                          ? region
                              .description(h.div, part)
                              .children(String(item.description))
                          : null
                      )
                  )
              })
            )
          ),
      })
    ),
})

export { Example }
