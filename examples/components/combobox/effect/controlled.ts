import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const countries = [
  { value: "ar", label: "Argentina" },
  { value: "au", label: "Australia" },
  { value: "at", label: "Austria" },
  { value: "be", label: "Belgium" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "cl", label: "Chile" },
  { value: "dk", label: "Denmark" },
  { value: "fi", label: "Finland" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "gr", label: "Greece" },
  { value: "jp", label: "Japan" },
  { value: "nl", label: "Netherlands" },
  { value: "es", label: "Spain" },
  { value: "se", label: "Sweden" },
  { value: "ch", label: "Switzerland" },
]

const countryLabel = (value: string) =>
  countries.find((country) => country.value === value)?.label ?? value

const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.NullOr(Schema.String), reason: Schema.String },
  Queried: { query: Schema.String, reason: Schema.String },
  Toggled: { open: Schema.Boolean, reason: Schema.String },
  ChoseJapan: {},
  Opened: {},
})

const Model = Schema.Struct({
  value: Schema.NullOr(Schema.String),
  query: Schema.String,
  open: Schema.Boolean,
})

const svg = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const chevron = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "m6 9 6 6 6-6"))

const check = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Example = Html.component({
  name: "Example",
  model: Model,
  message: Message,
  events: Log,
}).make({
  init: () => ({ value: "fr", query: "France", open: false }),
  update: ($, message) =>
    Message.match(message, {
      Changed: ({ value, reason }) =>
        $.evolve({ value: () => value }).emit(
          log(`value: ${value} (${reason})`)
        ),
      Queried: ({ query, reason }) =>
        $.evolve({ query: () => query }).emit(
          log(`query: “${query}” (${reason})`)
        ),
      Toggled: ({ open, reason }) =>
        $.evolve({ open: () => open }).emit(log(`open: ${open} (${reason})`)),
      ChoseJapan: () => $.evolve({ value: () => "jp" }),
      Opened: () => $.evolve({ open: () => true }),
    }),
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => Message.ChoseJapan())
          .children("Choose Japan"),
        h.button
          .attr("type", "button")
          .on("click", () => Message.Opened())
          .children("Open")
      ),
      Combobox(h, {
        props: {
          value: model.value,
          query: model.query,
          open: model.open,
          itemToLabel: countryLabel,
          debug: true,
        },
        onEmit: (event) => {
          switch (event._tag) {
            case "ValueChange":
              return Message.Changed({
                value: event.args[0],
                reason: event.args[1].reason,
              })
            case "QueryChange":
              return Message.Queried({
                query: event.args[0],
                reason: event.args[1].reason,
              })
            case "OpenChange":
              return Message.Toggled({
                open: event.args[0],
                reason: event.args[1].reason,
              })
            default:
              return undefined
          }
        },
        view: (combobox) =>
          contents(h).children(
            h.div
              .attr("data-slot", "stack")
              .children(
                combobox.label(h.label).children("Country"),
                h.div
                  .attr("data-slot", "row")
                  .children(
                    combobox
                      .input(h.input)
                      .attr("placeholder", "Search countries…"),
                    combobox
                      .trigger(h.button)
                      .attr("aria-label", "Show countries")
                      .children(chevron(h))
                  )
              ),
            combobox.present("content")
              ? combobox.content(h.div).children(
                  combobox.present("empty")
                    ? combobox
                        .empty(h.div)
                        .children(
                          combobox.stateOf("empty").empty
                            ? "No countries found."
                            : null
                        )
                    : null,
                  combobox.list(h.div).children(
                    ...countries.map((country) => {
                      const indicator = { item: country.value }
                      return combobox
                        .item(h.div.key(country.value), {
                          value: country.value,
                          label: country.label,
                        })
                        .children(
                          country.label,
                          combobox.present("item-indicator", indicator)
                            ? combobox
                                .itemIndicator(h.span, indicator)
                                .children(check(h))
                            : null
                        )
                    })
                  )
                )
              : null
          ),
      })
    ),
})

export { Example }
