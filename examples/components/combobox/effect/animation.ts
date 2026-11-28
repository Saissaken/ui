import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const frameworks = [
  { value: "next", label: "Next.js" },
  { value: "sveltekit", label: "SvelteKit" },
  { value: "nuxt", label: "Nuxt" },
  { value: "remix", label: "Remix" },
  { value: "astro", label: "Astro" },
  { value: "solidstart", label: "SolidStart" },
  { value: "qwik", label: "Qwik City" },
]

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

const Message = UiSchema.TaggedEnum({ Logged: { message: Schema.String } })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, { Logged: ({ message }) => $.emit(log(message)) }),
  view: (h) =>
    Combobox(h, {
      onEmit: (event) =>
        event._tag === "OpenChangeComplete"
          ? Message.Logged({
              message: event.args[0] ? "Finished opening" : "Finished closing",
            })
          : undefined,
      view: (combobox) =>
        contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              combobox.label(h.label).children("Framework"),
              h.div
                .attr("data-slot", "row")
                .children(
                  combobox
                    .input(h.input)
                    .attr("placeholder", "Select a framework"),
                  combobox
                    .trigger(h.button)
                    .attr("aria-label", "Show frameworks")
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
                          ? "No frameworks found."
                          : null
                      )
                  : null,
                combobox.list(h.div).children(
                  ...frameworks.map((framework) => {
                    const indicator = {
                      item: framework.value,
                      keepMounted: true,
                    }
                    return combobox
                      .item(h.div.key(framework.value), {
                        value: framework.value,
                        label: framework.label,
                      })
                      .children(
                        framework.label,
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
    }),
})

export { Example }
