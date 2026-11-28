import { Html } from "@effect/ui/html"
import { Accordion } from "@ui-sdk/effect/accordion"
import { Schema } from "effect"

const items = [
  {
    value: "shipping",
    label: "ما هي خيارات الشحن؟",
    content: "نقدم الشحن العادي والسريع والشحن في اليوم التالي.",
  },
  {
    value: "returns",
    label: "ما هي سياسة الإرجاع؟",
    content: "يمكنك إرجاع أي منتج غير مستخدم خلال ٣٠ يومًا.",
  },
  {
    value: "support",
    label: "كيف أتواصل مع الدعم؟",
    content: "راسلنا عبر البريد أو الدردشة، ونرد خلال ٢٤ ساعة.",
  },
]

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
    .children(h.path.attr("d", "m6 9 6 6 6-6"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      Accordion(h, {
        props: { defaultValue: ["shipping"] },
        view: (accordion) =>
          accordion.root(h.div).children(
            ...items.map((item) => {
              const value = { value: item.value }
              return accordion
                .item(h.div.key(item.value), value)
                .children(
                  accordion
                    .header(h.h3, value)
                    .children(
                      accordion
                        .trigger(h.button, value)
                        .children(item.label, chevron(h))
                    ),
                  accordion.present("panel", value)
                    ? accordion.panel(h.div, value).children(item.content)
                    : null
                )
            })
          ),
      })
    ),
})

export { Example }
