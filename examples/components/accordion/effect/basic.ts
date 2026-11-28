import { Html } from "@effect/ui/html"
import { Accordion } from "@ui-sdk/effect/accordion"
import { Schema } from "effect"

const items = [
  {
    value: "shipping",
    label: "What are your shipping options?",
    content: [
      "We offer standard (5 to 7 days), express (2 to 3 days) and overnight shipping.",
      "Every order ships with tracking, and orders over $50 ship free.",
    ],
  },
  {
    value: "returns",
    label: "What is your return policy?",
    content: [
      "Return any unused item in its original packaging within 30 days. Refunds arrive within 5 to 7 business days.",
    ],
  },
  {
    value: "support",
    label: "How can I reach support?",
    content: [
      "Write to us by email or chat, or call us. We answer within 24 hours on business days.",
    ],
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
                  ? accordion
                      .panel(h.div, value)
                      .children(
                        ...item.content.map((paragraph, index) =>
                          h.p.key(String(index)).children(paragraph)
                        )
                      )
                  : null
              )
          })
        ),
    }),
})

export { Example }
