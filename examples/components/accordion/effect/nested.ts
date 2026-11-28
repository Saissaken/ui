import { Html } from "@effect/ui/html"
import { Accordion } from "@ui-sdk/effect/accordion"
import { Schema } from "effect"

const sections: {
  value: string
  label: string
  content?: string
  topics?: { value: string; label: string; content: string }[]
}[] = [
  {
    value: "profile",
    label: "Profile",
    content: "Your name, photo and the email address people see.",
  },
  {
    value: "notifications",
    label: "Notifications",
    topics: [
      {
        value: "email",
        label: "Email",
        content: "A weekly digest, and mentions as they happen.",
      },
      {
        value: "push",
        label: "Push",
        content: "Direct messages and replies to your comments.",
      },
    ],
  },
  {
    value: "billing",
    label: "Billing",
    topics: [
      {
        value: "payment",
        label: "Payment methods",
        content: "A Visa card ending in 4242, used for every renewal.",
      },
      {
        value: "invoices",
        label: "Invoices",
        content: "Download a PDF of any invoice from the last two years.",
      },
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
      props: { defaultValue: ["notifications"] },
      view: (accordion) =>
        accordion.root(h.div).children(
          ...sections.map((section) => {
            const value = { value: section.value }
            const topics = section.topics
            return accordion.item(h.div.key(section.value), value).children(
              accordion
                .header(h.h3, value)
                .children(
                  accordion
                    .trigger(h.button, value)
                    .children(section.label, chevron(h))
                ),
              accordion.present("panel", value)
                ? accordion.panel(h.div, value).children(
                    topics
                      ? Accordion(h, {
                          props: { multiple: true },
                          view: (inner) =>
                            inner.root(h.div).children(
                              ...topics.map((topic) => {
                                const value = { value: topic.value }
                                return inner
                                  .item(h.div.key(topic.value), value)
                                  .children(
                                    inner
                                      .header(h.h4, value)
                                      .children(
                                        inner
                                          .trigger(h.button, value)
                                          .children(topic.label, chevron(h))
                                      ),
                                    inner.present("panel", value)
                                      ? inner
                                          .panel(h.div, value)
                                          .children(topic.content)
                                      : null
                                  )
                              })
                            ),
                        })
                      : h.div.children(section.content ?? "")
                  )
                : null
            )
          })
        ),
    }),
})

export { Example }
