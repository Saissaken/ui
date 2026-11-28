import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  Accordion,
  type AccordionItemProps,
  createAccordionController,
} from "@ui-sdk/effect/accordion"
import { Schema } from "effect"

const items = [
  {
    value: "account",
    label: "Account",
    content: "Your name, email address and profile photo.",
  },
  {
    value: "security",
    label: "Security",
    content: "Your password, passkeys and two-factor authentication.",
  },
  {
    value: "sessions",
    label: "Sessions",
    content: "Devices signed in to your account in the last 30 days.",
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

const accordion = createAccordionController()

const confirmClose: AccordionItemProps["onOpenChange"] = (open, details) => {
  if (!open && !window.confirm("Close the security settings?")) {
    details.cancel()
  }
}

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.Array(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Array(Schema.String),
  message: Message,
}).make({
  init: () => ["account"],
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value }) => $.set(value),
    }),
  view: (h, value) =>
    h.div.children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            accordion.open("security")
            return undefined
          })
          .children("Review security")
      ),
      Accordion(h, {
        props: { multiple: true, value: [...value], controller: accordion },
        onEmit: (event) =>
          event._tag === "ValueChange"
            ? Message.ChangedValue({ value: event.args[0] })
            : undefined,
        view: (settings) =>
          settings.root(h.div).children(
            ...items.map((item) => {
              const value = { value: item.value }
              return settings
                .item(h.div.key(item.value), {
                  value: item.value,
                  ...(item.value === "security" && {
                    onOpenChange: confirmClose,
                  }),
                })
                .children(
                  settings
                    .header(h.h3, value)
                    .children(
                      settings
                        .trigger(h.button, value)
                        .children(item.label, chevron(h))
                    ),
                  settings.present("panel", value)
                    ? settings.panel(h.div, value).children(item.content)
                    : null
                )
            })
          ),
      })
    ),
})

export { Example }
