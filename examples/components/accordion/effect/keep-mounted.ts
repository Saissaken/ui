import { Html } from "@effect/ui/html"
import { Accordion } from "@ui-sdk/effect/accordion"
import { Field } from "@ui-sdk/effect/field"
import { Textarea } from "@ui-sdk/effect/textarea"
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

const reply = { value: "reply" }
const formatting = { value: "formatting" }

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Accordion(h, {
      props: { defaultValue: ["reply"] },
      view: (accordion) =>
        accordion.root(h.div).children(
          accordion.item(h.div.key("reply"), reply).children(
            accordion
              .header(h.h3, reply)
              .children(
                accordion
                  .trigger(h.button, reply)
                  .children("Reply to this thread", chevron(h))
              ),
            accordion.panel(h.div, { ...reply, keepMounted: true }).children(
              Field(h, {
                view: (field) =>
                  field.root(h.div).children(
                    field.label(h.label).children("Message"),
                    Textarea(h, {
                      view: (textarea) =>
                        textarea
                          .root(field.control(h.textarea))
                          .attrs({ rows: "3", placeholder: "Write a reply…" }),
                    })
                  ),
              })
            )
          ),
          accordion
            .item(h.div.key("formatting"), formatting)
            .children(
              accordion
                .header(h.h3, formatting)
                .children(
                  accordion
                    .trigger(h.button, formatting)
                    .children("Formatting", chevron(h))
                ),
              accordion.present("panel", formatting)
                ? accordion
                    .panel(h.div, formatting)
                    .children(
                      h.p(
                        "Use **bold**, _italics_ and `code`. Links paste as previews."
                      )
                    )
                : null
            )
        ),
    }),
})

export { Example }
