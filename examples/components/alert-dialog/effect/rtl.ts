import { Html } from "@effect/ui/html"
import { AlertDialog } from "@ui-sdk/effect/alert-dialog"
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
      AlertDialog(h, {
        view: (alert) =>
          contents(h).children(
            alert.trigger(h.button).children("حذف الحساب"),
            alert.present("backdrop") ? alert.backdrop(h.div) : null,
            alert.present("content")
              ? alert
                  .content(h.div)
                  .children(
                    h.div
                      .attr("data-slot", "stack")
                      .children(
                        alert.title(h.h2).children("هل أنت متأكد تمامًا؟"),
                        alert
                          .description(h.p)
                          .children(
                            "لا يمكن التراجع عن هذا الإجراء. سيؤدي إلى حذف حسابك نهائيًا."
                          )
                      ),
                    h.div
                      .attr("data-slot", "row")
                      .children(
                        alert.close(h.button).children("إلغاء"),
                        alert
                          .close(h.button, { value: "confirm" })
                          .attr("data-variant", "solid")
                          .children("متابعة")
                      )
                  )
              : null
          ),
      })
    ),
})

export { Example }
