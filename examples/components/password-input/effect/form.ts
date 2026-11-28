import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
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
  SignedIn: { email: Schema.String, length: Schema.Number },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      SignedIn: ({ email, length }) =>
        $.emit(
          log(`Signed in as ${email}, with a password of ${length} characters`)
        ),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.form
        .attrs({ "data-slot": "stack", id: "sign-in" })
        .on("submit", ({ entries }) => {
          const get = (name: string) =>
            entries.find(([key]) => key === name)?.[1] ?? ""
          return Message.SignedIn({
            email: get("email"),
            length: get("password").length,
          })
        })
        .children(
          Field(h, {
            key: "email",
            props: { name: "email" },
            view: (field) =>
              field.root(h.div).children(
                field.label(h.label).children("Email"),
                Input(h, {
                  view: (input) =>
                    input
                      .root(field.control(h.input), { required: true })
                      .attrs({ type: "email", autocomplete: "username" }),
                })
              ),
          })
        ),
      Field(h, {
        key: "password",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Password"),
            PasswordInput(h, {
              props: { name: "password", form: "sign-in", required: true },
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
      h.div
        .attr("data-slot", "row")
        .children(
          h.button
            .attrs({ type: "submit", form: "sign-in", "data-variant": "solid" })
            .children("Sign In"),
          h.button.attrs({ type: "reset", form: "sign-in" }).children("Reset")
        )
    ),
})

export { Example }
