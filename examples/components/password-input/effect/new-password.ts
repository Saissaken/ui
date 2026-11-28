import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { PasswordInput } from "@ui-sdk/effect/password-input"
import { Schema } from "effect"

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

const CheckIcon = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const XIcon = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.attr("d", "M18 6 6 18"),
    h.path.attr("d", "m6 6 12 12")
  )

const rules = [
  {
    label: "At least 8 characters",
    test: (password: string) => password.length >= 8,
  },
  { label: "A number", test: (password: string) => /\d/.test(password) },
  {
    label: "An uppercase and a lowercase letter",
    test: (password: string) =>
      /[a-z]/.test(password) && /[A-Z]/.test(password),
  },
]

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "",
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value }) => $.set(value),
    }),
  view: (h, value) =>
    Field(h, {
      props: { name: "new-password" },
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Create a password"),
          PasswordInput(h, {
            props: { value, autoComplete: "new-password" },
            onEmit: (event) =>
              event._tag === "ValueChange"
                ? Message.ChangedValue({ value: event.args[0] })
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
          }),
          h.ul
            .attrs({
              "data-slot": "stack",
              "aria-label": "Password requirements",
            })
            .children(
              ...rules.map((rule) =>
                rule.test(value)
                  ? h.li
                      .key(rule.label)
                      .attr("data-slot", "row")
                      .children(
                        CheckIcon(h),
                        h.span
                          .attr("data-slot", "visually-hidden")
                          .children("Done:"),
                        rule.label
                      )
                  : h.li
                      .key(rule.label)
                      .attr("data-slot", "row")
                      .children(
                        XIcon(h),
                        h.span
                          .attr("data-slot", "visually-hidden")
                          .children("To do:"),
                        rule.label
                      )
              )
            )
        ),
    }),
})

export { Example }
