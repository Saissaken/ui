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

const external = <M>(h: Html.H<M>) =>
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
    .children(
      h.path.attr("d", "M15 3h6v6"),
      h.path.attr("d", "M10 14 21 3"),
      h.path.attr(
        "d",
        "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
      )
    )

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Listbox(h, {
      props: { defaultValue: "next", activation: "manual" },
      view: (listbox) =>
        listbox
          .root(h.div)
          .attr("aria-label", "Framework docs")
          .children(
            ...frameworks.map((framework) => {
              const item = { value: framework.value, label: framework.label }
              return listbox
                .item(h.a.key(framework.value), item)
                .attr("href", `#${framework.value}`)
                .children(
                  h.span.children(framework.label),
                  listbox.stateOf("item", item).selected ? external(h) : null
                )
            })
          ),
    }),
})

export { Example }
