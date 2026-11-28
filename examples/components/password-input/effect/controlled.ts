import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { PasswordInput } from "@ui-sdk/effect/password-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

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

const EyeOffIcon = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.attr(
      "d",
      "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"
    ),
    h.path.attr("d", "M14.084 14.158a3 3 0 0 1-4.242-4.242"),
    h.path.attr(
      "d",
      "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"
    ),
    h.path.attr("d", "m2 2 20 20")
  )

const EyeIcon = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.attr(
      "d",
      "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
    ),
    h.circle.attrs({ cx: "12", cy: "12", r: "3" })
  )

const Message = UiSchema.TaggedEnum({
  ChangedVisible: { visible: Schema.Boolean, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
  events: Log,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, {
      ChangedVisible: ({ visible, reason }) =>
        $.set(visible).emit(log(`${visible ? "Shown" : "Hidden"} (${reason})`)),
    }),
  view: (h, visible) =>
    Field(h, {
      props: { name: "password" },
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Password"),
          PasswordInput(h, {
            props: { visible },
            onEmit: (event) =>
              event._tag === "VisibleChange"
                ? Message.ChangedVisible({
                    visible: event.args[0],
                    reason: event.args[1].reason,
                  })
                : undefined,
            view: (password) =>
              password.root(h.div).children(
                password.control(field.control(h.input)),
                password
                  .toggle(h.button)
                  .attr("aria-label", "Show password")
                  .children(
                    password.stateOf("toggle").visible
                      ? EyeOffIcon(h)
                      : EyeIcon(h)
                  )
              ),
          })
        ),
    }),
})

export { Example }
