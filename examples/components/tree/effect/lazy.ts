import type { View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Tree } from "@ui-sdk/effect/tree"
import { Schema } from "effect"

type Node = { value: string; label: string; branch?: boolean }

const top: Node[] = [
  { value: "users", label: "users", branch: true },
  { value: "orders", label: "orders", branch: true },
  { value: "archive", label: "archive", branch: true },
]

let archiveAsked = false
async function fetchChildren(value: string, signal: AbortSignal) {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 800)
    signal.addEventListener(
      "abort",
      () => (clearTimeout(timer), reject(signal.reason))
    )
  })
  if (value === "archive" && !archiveAsked) {
    archiveAsked = true
    throw new Error("Network error")
  }
  return Array.from({ length: 3 }, (_, index) => ({
    value: `${value}/${index + 1}`,
    label: `${value.slice(0, -1)}_${index + 1}.json`,
  }))
}

const loaded = new Map<string, Node[]>()

async function loadChildren(
  value: string,
  { signal }: { signal: AbortSignal }
) {
  loaded.set(value, await fetchChildren(value, signal))
}

const icon = <M>(h: Html.H<M>, ...paths: string[]) =>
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
    .children(...paths.map((d) => h.path.attr("d", d)))

const chevronRight = "m9 18 6-6-6-6"
const loaderCircle = "M21 12a9 9 0 1 1-6.219-8.56"
const rotateCw = [
  "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
  "M21 3v5h-5",
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Tree(h, {
      props: {
        loadChildren,
        announcement: ({ type, label }) =>
          ({
            expanded: "Expanded",
            collapsed: "Collapsed",
            loading: `Loading ${label}`,
            "load-failed": `${label} didn't load. Try again.`,
          })[type],
      },
      view: (tree) => {
        const render = (
          list: Node[],
          parent: string | null
        ): View.Children<never, never> =>
          list.map(({ value, label, branch }) => {
            const children = loaded.get(value)
            const state = tree.stateOf("indicator", { value })
            return tree
              .item(h.div.key(value), { value, parent, branch })
              .children(
                tree
                  .label(h.span, { value })
                  .children(
                    branch
                      ? tree
                          .indicator(h.span, { value })
                          .children(
                            state.loading
                              ? icon(h, loaderCircle)
                              : state.failed
                                ? icon(h, ...rotateCw)
                                : icon(h, chevronRight)
                          )
                      : null,
                    label
                  ),
                children && tree.present("group", { value })
                  ? tree
                      .group(h.div, { value })
                      .children(...render(children, value))
                  : null
              )
          })
        return tree
          .root(h.div)
          .attr("aria-label", "Database")
          .children(...render(top, null))
      },
    }),
})

export { Example }
