import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attrs({ "data-slot": "stack", dir: "rtl" }).children(
      Field(h, {
        key: "card-name",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("الاسم على البطاقة"),
            Input(h, {
              view: (input) =>
                input.root(field.control(h.input)).attrs({
                  name: "card-name",
                  autocomplete: "cc-name",
                  placeholder: "ليلى حسن",
                }),
            })
          ),
      }),
      Field(h, {
        key: "card-number",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("رقم البطاقة"),
            Input(h, {
              view: (input) =>
                input.root(field.control(h.input)).attrs({
                  name: "card-number",
                  inputmode: "numeric",
                  autocomplete: "cc-number",
                  placeholder: "1234 5678 9012 3456",
                }),
            }),
            field.description(h.p).children("أدخل الرقم المكون من 16 خانة.")
          ),
      }),
      Checkbox(h, {
        key: "save-card",
        props: { name: "save-card", defaultChecked: true },
        view: (checkbox) =>
          Field(h, {
            view: (field) =>
              field.root(h.div).children(
                checkbox.root(field.control(h.button)).children(
                  checkbox.present("indicator")
                    ? checkbox.indicator(h.span).children(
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
                          .children(h.path.attr("d", "M20 6 9 17l-5-5"))
                      )
                    : null
                ),
                checkbox.input(h.input),
                field.label(h.label).children("احفظ البطاقة للمدفوعات القادمة")
              ),
          }),
      })
    ),
})

export { Example }
