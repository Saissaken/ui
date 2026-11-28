import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
]

const backups = [
  { value: "hourly", label: "Hourly", disabled: true },
  { value: "daily", label: "Daily", disabled: false },
  { value: "weekly", label: "Weekly", disabled: false },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      Field(h, {
        key: "theme",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Theme"),
            field.description(h.p).children("Set by your organization."),
            RadioGroup(h, {
              props: { defaultValue: "light", disabled: true },
              view: (group) =>
                group.group(h.div).children(
                  ...themes.map((theme) => {
                    const value = theme.value
                    return h.label
                      .key(value)
                      .attr("data-slot", "label")
                      .children(
                        group
                          .root(h.button, { value })
                          .children(
                            group.present("indicator", { value })
                              ? group.indicator(h.span, { value })
                              : null
                          ),
                        group.input(h.input, { value }),
                        theme.label
                      )
                  })
                ),
            })
          ),
      }),
      Field(h, {
        key: "backups",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Backups"),
            field
              .description(h.p)
              .children("Hourly backups need the Pro plan."),
            RadioGroup(h, {
              props: { defaultValue: "daily" },
              view: (group) =>
                group.group(h.div).children(
                  ...backups.map((backup) => {
                    const value = backup.value
                    return h.label
                      .key(value)
                      .attr("data-slot", "label")
                      .children(
                        group
                          .root(h.button, { value, disabled: backup.disabled })
                          .children(
                            group.present("indicator", { value })
                              ? group.indicator(h.span, { value })
                              : null
                          ),
                        group.input(h.input, {
                          value,
                          disabled: backup.disabled,
                        }),
                        backup.label
                      )
                  })
                ),
            })
          ),
      })
    ),
})

export { Example }
