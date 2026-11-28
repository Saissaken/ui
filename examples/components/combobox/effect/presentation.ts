import { Html } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Combobox(h, {
      props: { presentation: "sheet" },
      view: (combobox) => {
        const sheet = combobox.present("header")
        const input = combobox
          .input(h.input)
          .attr("placeholder", "Select a framework")
        const content = combobox.present("content")
          ? combobox.content(h.div).children(
              sheet
                ? combobox.header(h.div.key("header")).children(input)
                : null,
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
        return contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              combobox.label(h.label).children("Framework"),
              h.div
                .attr("data-slot", "row")
                .children(
                  sheet ? null : input,
                  combobox
                    .trigger(h.button)
                    .attr("aria-label", "Show frameworks")
                    .children(chevron(h))
                )
            ),
          content && combobox.present("viewport")
            ? combobox.viewport(h.div).children(content)
            : content
        )
      },
    }),
})

export { Example }
