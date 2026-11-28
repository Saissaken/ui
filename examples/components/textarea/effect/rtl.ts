import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Textarea } from "@ui-sdk/effect/textarea"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Field(h, {
      props: { name: "feedback" },
      view: (field) =>
        field
          .root(h.div)
          .attr("dir", "rtl")
          .children(
            field.label(h.label).children("ملاحظاتك"),
            Textarea(h, {
              props: { autoResize: true },
              view: (textarea) =>
                textarea
                  .root(field.control(h.textarea))
                  .attrs({ placeholder: "أخبرنا برأيك…" }),
            }),
            field.description(h.p).children("نقرأ كل رسالة.")
          ),
    }),
})

export { Example }
