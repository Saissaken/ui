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

const frameworkLabel = (value: string) =>
  frameworks.find((framework) => framework.value === value)?.label ?? value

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
const remove = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.key("a").attr("d", "M18 6 6 18"),
    h.path.key("b").attr("d", "m6 6 12 12")
  )

const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.NullOr(Schema.String), reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.NullOr(Schema.String),
  message: Message,
  events: Log,
}).make({
  init: () => "sveltekit",
  update: ($, message) =>
    Message.match(message, {
      Changed: ({ value, reason }) =>
        $.set(value).emit(
          log(`${value ? frameworkLabel(value) : "Cleared"} (${reason})`)
        ),
    }),
  view: (h, value) =>
    Combobox(h, {
      props: { value, itemToLabel: frameworkLabel },
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? Message.Changed({
              value: event.args[0],
              reason: event.args[1].reason,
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
                  combobox.present("clear")
                    ? combobox
                        .clear(h.button)
                        .key("clear")
                        .attr("aria-label", "Clear framework")
                        .children(remove(h))
                    : null,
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
                    const indicator = { item: framework.value }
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
