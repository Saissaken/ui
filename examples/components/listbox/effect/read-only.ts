import { Html } from "@effect/ui/html"
import { Listbox } from "@ui-sdk/effect/listbox"
import { Schema } from "effect"

const frameworks = [
  { value: "next", label: "Next.js" },
  { value: "remix", label: "Remix" },
  { value: "astro", label: "Astro" },
  { value: "nuxt", label: "Nuxt" },
  { value: "sveltekit", label: "SvelteKit" },
]

const check = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Listbox(h, {
      props: { readOnly: true, defaultValue: "nuxt" },
      view: (listbox) =>
        listbox
          .root(h.div)
          .attr("aria-label", "Framework")
          .children(
            ...frameworks.map((entry) => {
              const indicator = { item: entry.value }
              return listbox
                .item(h.div.key(entry.value), { value: entry.value })
                .children(
                  entry.label,
                  listbox.present("item-indicator", indicator)
                    ? listbox
                        .itemIndicator(h.span, indicator)
                        .children(check(h))
                    : null
                )
            })
          ),
    }),
})

export { Example }
