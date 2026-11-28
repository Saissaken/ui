import { Html } from "@effect/ui/html"
import { Switch } from "@ui-sdk/effect/switch"
import { Schema } from "effect"

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const moon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
    )
  )

const sun = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.circle.attrs({ cx: "12", cy: "12", r: "4" }),
    h.path.attr("d", "M12 2v2"),
    h.path.attr("d", "M12 20v2"),
    h.path.attr("d", "m4.93 4.93 1.41 1.41"),
    h.path.attr("d", "m17.66 17.66 1.41 1.41"),
    h.path.attr("d", "M2 12h2"),
    h.path.attr("d", "M20 12h2"),
    h.path.attr("d", "m6.34 17.66-1.41 1.41"),
    h.path.attr("d", "m19.07 4.93-1.41 1.41")
  )

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Switch(h, {
      view: (control) =>
        h.label
          .attr("data-slot", "label")
          .children(
            "Dark mode",
            control
              .root(h.button)
              .children(
                control
                  .thumb(h.span)
                  .children(control.stateOf("thumb").checked ? moon(h) : sun(h))
              ),
            control.input(h.input)
          ),
    }),
})

export { Example }
