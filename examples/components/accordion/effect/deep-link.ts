import { Html } from "@effect/ui/html"
import { Accordion } from "@ui-sdk/effect/accordion"
import { Schema } from "effect"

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
  view: (h) => {
    const sections = [
      {
        value: "returns",
        label: "Returns",
        content: [
          h.p
            .key("policy")
            .children(
              "Return any unused item in its original packaging within 30 days."
            ),
          h.p
            .key("label")
            .attr("id", "return-label")
            .children(
              "To print a return label, open the order and choose Return. The label is free."
            ),
        ],
      },
      {
        value: "refunds",
        label: "Refunds",
        content: [
          h.p
            .key("card")
            .children("Refunds go back to the card you paid with."),
          h.p
            .key("timeline")
            .attr("id", "refund-timeline")
            .children(
              "Timeline: we inspect the item within 2 days of receiving it, and your bank shows the refund 5 to 7 business days later."
            ),
        ],
      },
      {
        value: "exchanges",
        label: "Exchanges",
        content: [
          h.p
            .key("exchange")
            .children(
              "Start a return, choose Exchange and pick the new size. Shipping both ways is free."
            ),
        ],
      },
    ]
    return h.div.children(
      h.nav
        .attrs({ "data-slot": "controls", "aria-label": "Jump to" })
        .children(
          h.a
            .attr("href", "#refund-timeline")
            .children("Jump to the refund timeline"),
          h.a.attr("href", "#return-label").children("Print a return label")
        ),
      Accordion(h, {
        props: { hiddenUntilFound: true },
        view: (accordion) =>
          accordion.root(h.div).children(
            ...sections.map((section) => {
              const value = { value: section.value }
              return accordion
                .item(h.div.key(section.value), value)
                .children(
                  accordion
                    .header(h.h3, value)
                    .children(
                      accordion
                        .trigger(h.button, value)
                        .children(section.label, chevron(h))
                    ),
                  accordion.present("panel", value)
                    ? accordion
                        .panel(h.div, value)
                        .children(
                          h.div
                            .attr("data-slot", "stack")
                            .children(...section.content)
                        )
                    : null
                )
            })
          ),
      })
    )
  },
})

export { Example }
