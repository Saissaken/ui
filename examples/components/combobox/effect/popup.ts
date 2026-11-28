import { Command, UiSchema } from "@effect/ui"
import { Html, HtmlCommand } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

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

const Button = Html.ref("Button", "button")

const anchor = { anchor: 'button[aria-label="Country"]' }

const search = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.attr("d", "m21 21-4.34-4.34"),
    h.circle.attrs({ cx: "11", cy: "11", r: "8" })
  )

const Message = UiSchema.TaggedEnum({
  Queried: { query: Schema.String },
  Closed: {},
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
  model: Schema.String,
  message: Message,
}).make({
  init: () => "",
  update: ($, message) =>
    Message.match(message, {
      Queried: ({ query }) => $.set(query),
      Closed: () =>
        $.run(Command.asNoop(HtmlCommand.Focus.make({ ref: Button }))),
    }),
  view: (h, query) =>
    Combobox(h, {
      props: { defaultValue: "jp", itemToLabel: countryLabel, query },
      onEmit: (event) => {
        switch (event._tag) {
          case "QueryChange":
            return Message.Queried({ query: event.args[0] })
          case "OpenChange":
            return event.args[0] ? Message.Queried({ query: "" }) : undefined
          case "OpenChangeComplete":
            return event.args[0] ? undefined : Message.Closed()
          default:
            return undefined
        }
      },
      view: (combobox) => {
        const value = combobox.stateOf("value")
        return contents(h).children(
          combobox
            .trigger(h.button)
            .ref(Button)
            .attr("aria-label", "Country")
            .children(
              h.span.children(value.label || "Select a country"),
              chevron(h)
            ),
          combobox.present("content", anchor)
            ? combobox.content(h.div, anchor).children(
                h.div.attr("data-slot", "row").children(
                  search(h),
                  combobox.input(h.input).attrs({
                    autofocus: "",
                    "aria-label": "Search countries",
                    placeholder: "Search…",
                  })
                ),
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
        )
      },
    }),
})

export { Example }
