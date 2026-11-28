import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Combobox, createComboboxController } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Schema } from "effect"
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

const country = createComboboxController<string>()

const Message = UiSchema.TaggedEnum({
  Logged: { message: Schema.String },
  OpenedAndWaiting: {},
})

const OpenAndWait = Command.make("OpenAndWait", {}, () =>
  Effect.promise(() => country.open()).pipe(
    Effect.map(({ reason }) =>
      Message.Logged({
        message: `Closed by ${reason}, with ${country.getValue() ?? "nothing"}`,
      })
    )
  )
)

const control = <M>(h: Html.H<M>, label: string, run: () => void) =>
  h.button
    .key(label)
    .attr("type", "button")
    .on("click", () => {
      run()
      return undefined
    })
    .children(label)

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
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Logged: ({ message }) => $.emit(log(message)),
      OpenedAndWaiting: () => $.run(OpenAndWait.make()),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .key("Open and Wait")
          .attr("type", "button")
          .on("click", () => Message.OpenedAndWaiting())
          .children("Open and Wait"),
        control(h, "Search “sw”", () => {
          country.focus()
          country.setQuery("sw")
          country.open()
        }),
        control(h, "Choose Germany", () => country.setValue("de")),
        control(h, "Clear", () => country.clear())
      ),
      Combobox(h, {
        props: { controller: country, itemToLabel: countryLabel },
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
                    ...countries.map((entry) => {
                      const indicator = { item: entry.value }
                      return combobox
                        .item(h.div.key(entry.value), {
                          value: entry.value,
                          label: entry.label,
                        })
                        .children(
                          entry.label,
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
