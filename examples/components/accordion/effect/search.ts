import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Accordion } from "@ui-sdk/effect/accordion"
import { Schema } from "effect"

const faq = [
  {
    value: "returns",
    question: "What is your return policy?",
    answer:
      "Return any unused item within 30 days. Once it reaches us, your refund is on its way.",
  },
  {
    value: "refunds",
    question: "How long do refunds take?",
    answer:
      "Refunds reach your card within 5 to 7 business days after we receive the item.",
  },
  {
    value: "shipping",
    question: "Do you ship internationally?",
    answer:
      "We ship to 40 countries. Duties are included in the price at checkout.",
  },
  {
    value: "tracking",
    question: "How do I track my order?",
    answer:
      "Every shipping email has a tracking link. You'll also find it under Orders.",
  },
  {
    value: "exchange",
    question: "Can I exchange an item for another size?",
    answer:
      "Yes. Start a return, choose Exchange and pick the new size. Shipping is free.",
  },
  {
    value: "gift",
    question: "Can I send an order as a gift?",
    answer:
      "Add a gift note at checkout and we'll leave the prices off the packing slip.",
  },
]

function matches(question: (typeof faq)[number], query: string) {
  const search = query.trim().toLowerCase()
  return (
    !search ||
    question.question.toLowerCase().includes(search) ||
    question.answer.toLowerCase().includes(search)
  )
}

function highlight(text: string, query: string) {
  const search = query.trim().toLowerCase()
  if (!search) {
    return [{ text, match: false }]
  }
  const parts: { text: string; match: boolean }[] = []
  let start = 0
  for (let index = text.toLowerCase().indexOf(search); index !== -1;) {
    if (index > start) {
      parts.push({ text: text.slice(start, index), match: false })
    }
    parts.push({ text: text.slice(index, index + search.length), match: true })
    start = index + search.length
    index = text.toLowerCase().indexOf(search, start)
  }
  if (start < text.length) {
    parts.push({ text: text.slice(start), match: false })
  }
  return parts
}

const Highlight = <M>(h: Html.H<M>, text: string, query: string) =>
  highlight(text, query).map((part, index) =>
    part.match ? h.mark.key(String(index)).children(part.text) : part.text
  )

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

const Model = Schema.Struct({
  query: Schema.String,
  value: Schema.Array(Schema.String),
})

const Message = UiSchema.TaggedEnum({
  Searched: { query: Schema.String },
  ChangedValue: { value: Schema.Array(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Model,
  message: Message,
}).make({
  init: () => ({ query: "", value: [] }),
  update: ($, message) =>
    Message.match(message, {
      Searched: ({ query }) =>
        $.set({
          query,
          value: query.trim()
            ? faq
                .filter((question) => matches(question, query))
                .map((question) => question.value)
            : [],
        }),
      ChangedValue: ({ value }) => $.evolve({ value }),
    }),
  view: (h, model) => {
    const results = faq.filter((question) => matches(question, model.query))
    return h.div.children(
      h.div.attr("data-slot", "controls").children(
        h.input
          .attrs({
            type: "search",
            "aria-label": "Search questions",
            placeholder: "Search questions…",
          })
          .value(model.query)
          .on("input", ({ value }) => Message.Searched({ query: value }))
      ),
      Accordion(h, {
        props: { multiple: true, value: [...model.value] },
        onEmit: (event) =>
          event._tag === "ValueChange"
            ? Message.ChangedValue({ value: event.args[0] })
            : undefined,
        view: (accordion) =>
          accordion.root(h.div).children(
            ...results.map((question) => {
              const value = { value: question.value }
              return accordion
                .item(h.div.key(question.value), value)
                .children(
                  accordion
                    .header(h.h3, value)
                    .children(
                      accordion
                        .trigger(h.button, value)
                        .children(
                          h.span.children(
                            ...Highlight(h, question.question, model.query)
                          ),
                          chevron(h)
                        )
                    ),
                  accordion.present("panel", value)
                    ? accordion
                        .panel(h.div, value)
                        .children(...Highlight(h, question.answer, model.query))
                    : null
                )
            })
          ),
      }),
      h.p
        .attrs({ "data-slot": "hint", role: "status" })
        .children(
          results.length === 0 ? `No questions match “${model.query}”.` : ""
        )
    )
  },
})

export { Example }
