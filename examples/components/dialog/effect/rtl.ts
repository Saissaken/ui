import { Html } from "@effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      Dialog(h, {
        view: (dialog) =>
          contents(h).children(
            dialog.trigger(h.button).children("تعديل الملف الشخصي"),
            dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
            dialog.present("content")
              ? dialog
                  .content(h.div)
                  .children(
                    h.div
                      .attr("data-slot", "stack")
                      .children(
                        dialog.title(h.h2).children("تعديل الملف الشخصي"),
                        dialog
                          .description(h.p)
                          .children("أجرِ التغييرات على ملفك الشخصي هنا.")
                      ),
                    h.label
                      .attr("data-slot", "label")
                      .children("الاسم", h.input.attr("value", "بيدرو دوارتي")),
                    h.div
                      .attr("data-slot", "row")
                      .children(
                        dialog.close(h.button).children("إلغاء"),
                        dialog
                          .close(h.button, { value: "save" })
                          .attr("data-variant", "solid")
                          .children("حفظ")
                      )
                  )
              : null
          ),
      })
    ),
})

export { Example }
