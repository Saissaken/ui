import { Html } from "@effect/ui/html"
import { Checkbox, CheckboxGroup } from "@ui-sdk/effect/checkbox"
import { contents } from "@ui-sdk/effect/primitive"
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

const check = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const minus = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"))

const backups = [
  { value: "photos", label: "Photos" },
  { value: "documents", label: "Documents" },
  { value: "messages", label: "Messages" },
]

const folders = [
  { value: "desktop", label: "Desktop", disabled: true },
  { value: "projects", label: "Projects", disabled: false },
  { value: "downloads", label: "Downloads", disabled: false },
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
      h.div
        .key("backups")
        .attr("data-slot", "stack")
        .children(
          h.h3.attr("id", "disabled-backups").children("Backups"),
          h.p
            .attr("data-slot", "hint")
            .children("Managed by your organization."),
          CheckboxGroup(h, {
            key: "backups",
            props: { defaultValue: ["photos", "documents"], disabled: true },
            view: (group) =>
              contents(h).children(
                group
                  .group(h.div)
                  .attr("aria-labelledby", "disabled-backups")
                  .children(
                    ...backups.map((item) =>
                      Checkbox(h, {
                        key: item.value,
                        props: { value: item.value, group: () => group.api },
                        view: (checkbox) =>
                          h.label
                            .attr("data-slot", "label")
                            .children(
                              checkbox
                                .root(h.button)
                                .children(
                                  checkbox.present("indicator")
                                    ? checkbox
                                        .indicator(h.span)
                                        .children(check(h))
                                    : null
                                ),
                              checkbox.input(h.input),
                              item.label
                            ),
                      })
                    )
                  ),
                group.groupInput(h.input)
              ),
          })
        ),
      h.div
        .key("folders")
        .attr("data-slot", "stack")
        .children(
          h.h3.attr("id", "disabled-folders").children("Sync folders"),
          CheckboxGroup(h, {
            key: "folders",
            props: {
              defaultValue: ["desktop"],
              allValues: folders.map((item) => item.value),
            },
            view: (group) =>
              contents(h).children(
                group
                  .group(h.div)
                  .attr("aria-labelledby", "disabled-folders")
                  .children(
                    Checkbox(h, {
                      key: "parent",
                      props: { parent: true, group: () => group.api },
                      view: (checkbox) =>
                        h.label
                          .attr("data-slot", "label")
                          .children(
                            checkbox
                              .root(h.button)
                              .children(
                                checkbox.present("indicator")
                                  ? checkbox
                                      .indicator(h.span)
                                      .children(check(h), minus(h))
                                  : null
                              ),
                            checkbox.input(h.input),
                            "Select all"
                          ),
                    }),
                    h.div.attr("data-slot", "stack").children(
                      ...folders.map((item) =>
                        Checkbox(h, {
                          key: item.value,
                          props: {
                            value: item.value,
                            disabled: item.disabled,
                            group: () => group.api,
                          },
                          view: (checkbox) =>
                            h.label
                              .attr("data-slot", "label")
                              .children(
                                checkbox
                                  .root(h.button)
                                  .children(
                                    checkbox.present("indicator")
                                      ? checkbox
                                          .indicator(h.span)
                                          .children(check(h))
                                      : null
                                  ),
                                checkbox.input(h.input),
                                item.label
                              ),
                        })
                      )
                    )
                  ),
                group.groupInput(h.input)
              ),
          })
        )
    ),
})

export { Example }
