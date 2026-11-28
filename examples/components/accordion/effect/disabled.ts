import { Html } from "@effect/ui/html"
import { Accordion } from "@ui-sdk/effect/accordion"
import { Schema } from "effect"

const items = [
  {
    value: "access",
    label: "Can I access my account history?",
    content:
      "Yes. Every order and payment from the last five years is in your account.",
  },
  {
    value: "premium",
    label: "Premium feature information",
    content:
      "Premium includes priority support and early access to new features.",
    disabled: true,
  },
  {
    value: "email",
    label: "How do I update my email address?",
    content:
      "Open Settings, then Account, and change it there. We'll send a confirmation link.",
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
      view: (accordion) =>
        accordion.root(h.div).children(
          ...items.map((item) => {
            const value = { value: item.value }
            return accordion
              .item(h.div.key(item.value), {
                value: item.value,
                disabled: item.disabled,
              })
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
    }),
})

export { Example }
