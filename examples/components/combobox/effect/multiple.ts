import { Html } from "@effect/ui/html"
import { Combobox, comboboxChips } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const ComboboxWithChips = Combobox.with(comboboxChips)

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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ComboboxWithChips(h, {
      props: {
        multiple: true,
        defaultValue: ["next", "astro"],
        itemToLabel: frameworkLabel,
      },
      view: (combobox) => {
        const value = combobox.stateOf("value")
        return contents(h).children(
          h.div.attr("data-slot", "stack").children(
            combobox.label(h.label).children("Frameworks"),
            h.div.attr("data-slot", "row").children(
              combobox.chips(h.div).children(
                ...(value.value as string[]).map((chip, index) => {
                  const props = { value: chip }
                  return combobox
                    .chip(h.span.key(chip), props)
                    .children(
                      value.labels[index],
                      combobox
                        .chipRemove(h.button, props)
                        .attr("aria-label", `Remove ${value.labels[index]}`)
                        .children(remove(h))
                    )
                }),
                combobox.input(h.input).attr("placeholder", "Add a framework…")
              ),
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
        )
      },
    }),
})

export { Example }
