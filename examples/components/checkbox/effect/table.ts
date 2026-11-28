import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox, CheckboxGroup } from "@ui-sdk/effect/checkbox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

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

const people = [
  {
    id: "hollis",
    name: "Hollis Grant",
    email: "hollis@example.com",
    role: "Owner",
  },
  {
    id: "ines",
    name: "Inès Moreau",
    email: "ines@example.com",
    role: "Editor",
  },
  {
    id: "kofi",
    name: "Kofi Mensah",
    email: "kofi@example.com",
    role: "Viewer",
  },
  {
    id: "wren",
    name: "Wren Takahashi",
    email: "wren@example.com",
    role: "Editor",
  },
]

const Message = UiSchema.TaggedEnum({
  ChangedSelection: { selected: Schema.Array(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Array(Schema.String),
  message: Message,
  events: Log,
}).make({
  init: () => ["hollis"],
  update: ($, message) =>
    Message.match(message, {
      ChangedSelection: ({ selected }) =>
        $.set(selected).emit(
          log(`${selected.length} of ${people.length} selected`)
        ),
    }),
  view: (h, selected) =>
    CheckboxGroup(h, {
      props: {
        value: [...selected],
        allValues: people.map((person) => person.id),
      },
      onEmit: {
        ValueChange: ({ args: [next] }) =>
          Message.ChangedSelection({ selected: next }),
      },
      view: (group) =>
        contents(h).children(
          group
            .group(h.div)
            .attr("aria-label", "Team members")
            .children(
              h.table.children(
                h.caption
                  .attr("data-slot", "visually-hidden")
                  .children("Team members"),
                h.thead.children(
                  h.tr.children(
                    h.th.children(
                      Checkbox(h, {
                        key: "all",
                        props: { parent: true, group: () => group.api },
                        view: (checkbox) =>
                          contents(h).children(
                            checkbox
                              .root(h.button)
                              .attr("aria-label", "Select all")
                              .children(
                                checkbox.present("indicator")
                                  ? checkbox
                                      .indicator(h.span)
                                      .children(check(h), minus(h))
                                  : null
                              ),
                            checkbox.input(h.input)
                          ),
                      })
                    ),
                    h.th("Name"),
                    h.th("Email"),
                    h.th("Role")
                  )
                ),
                h.tbody.children(
                  ...people.map((person) =>
                    h.tr.key(person.id).children(
                      h.td.children(
                        Checkbox(h, {
                          key: person.id,
                          props: { value: person.id, group: () => group.api },
                          view: (checkbox) =>
                            contents(h).children(
                              checkbox
                                .root(h.button)
                                .attr("aria-label", `Select ${person.name}`)
                                .children(
                                  checkbox.present("indicator")
                                    ? checkbox
                                        .indicator(h.span)
                                        .children(check(h))
                                    : null
                                ),
                              checkbox.input(h.input)
                            ),
                        })
                      ),
                      h.td(person.name),
                      h.td(person.email),
                      h.td(person.role)
                    )
                  )
                )
              )
            ),
          group.groupInput(h.input)
        ),
    }),
})

export { Example }
