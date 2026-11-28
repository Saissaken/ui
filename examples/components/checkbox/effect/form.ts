import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const check = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const choices = [
  {
    name: "terms",
    value: "yes",
    required: true,
    defaultChecked: false,
    label: "Accept terms and conditions",
    description: "You agree to our Terms of Service and Privacy Policy.",
  },
  {
    name: "newsletter",
    value: "weekly",
    required: false,
    defaultChecked: true,
    label: "Send me the weekly newsletter",
    description: "Product news and tips, once a week. Unsubscribe anytime.",
  },
]

const Entries = Schema.Array(Schema.Tuple([Schema.String, Schema.String]))

const Message = UiSchema.TaggedEnum({ Submitted: { entries: Entries } })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) => {
        const pairs = entries.map(([name, value]) => `${name}=${value}`)
        return $.emit(
          log(
            pairs.length ? `Submitted ${pairs.join("&")}` : "Submitted nothing"
          )
        )
      },
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        ...choices.map((choice) =>
          Field(h, {
            key: choice.name,
            view: (field) =>
              field.root(h.div).children(
                Checkbox(h, {
                  props: {
                    name: choice.name,
                    value: choice.value,
                    required: choice.required,
                    defaultChecked: choice.defaultChecked,
                  },
                  view: (checkbox) =>
                    contents(h).children(
                      checkbox
                        .root(h.button)
                        .children(
                          checkbox.present("indicator")
                            ? checkbox.indicator(h.span).children(check(h))
                            : null
                        ),
                      checkbox.input(h.input)
                    ),
                }),
                h.div
                  .attr("data-slot", "stack")
                  .children(
                    field.label(h.label).children(choice.label),
                    field.description(h.p).children(choice.description)
                  )
              ),
          })
        ),
        h.div
          .attr("data-slot", "row")
          .children(
            h.button.attr("type", "submit").children("Create Account"),
            h.button.attr("type", "reset").children("Reset")
          )
      ),
})

export { Example }
