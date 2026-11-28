import { Command, Renderer, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import {
  ConnectedPopover,
  createPopoverController,
  Popover,
} from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Option, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Member = Schema.Struct({ name: Schema.String, role: Schema.String })
type Member = typeof Member.Type

const roles = ["Admin", "Editor", "Viewer"]

const popover = createPopoverController<Member>()

const Newest = Html.ref("Newest", "button")

const Message = UiSchema.TaggedEnum({
  EditedNewest: {},
  Closed: { reason: Schema.String, returned: Schema.String },
  Editing: { name: Schema.String },
  Saved: { name: Schema.String, role: Schema.String },
})

const OpenEditor = Command.make(
  "OpenEditor",
  { args: { member: Member } },
  ({ member }) =>
    Renderer.Refs.use((refs) => refs.lookup(Newest)).pipe(
      Effect.flatMap((anchor) =>
        Effect.promise(() =>
          popover.open({
            payload: member,
            anchor: Option.getOrUndefined(anchor),
          })
        )
      ),
      Effect.map((result) =>
        Message.Closed({
          reason: result.reason,
          returned: result.returnValue ?? "nothing",
        })
      )
    )
)

const Example = Html.component({
  name: "Example",
  model: Schema.Array(Member),
  message: Message,
  events: Log,
}).make({
  init: () => [
    { name: "Hollis Grant", role: "Owner" },
    { name: "Inès Moreau", role: "Editor" },
    { name: "Kofi Mensah", role: "Viewer" },
    { name: "Wren Takahashi", role: "Viewer" },
  ],
  update: ($, message) =>
    Message.match(message, {
      EditedNewest: () =>
        $.run(OpenEditor.make({ member: $.model[$.model.length - 1]! })),
      Closed: ({ reason, returned }) =>
        $.emit(log(`Closed (${reason}), returned ${returned}`)),
      Editing: ({ name }) => $.emit(log(`Editing ${name}`)),
      Saved: ({ name, role }) =>
        $.set(
          $.model.map((entry) =>
            entry.name === name ? { ...entry, role } : entry
          )
        ),
    }),
  view: (h, members) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .ref(Newest)
          .attr("type", "button")
          .on("click", () => Message.EditedNewest())
          .children("Edit Newest Member")
      ),
      h.ul.attr("data-slot", "list").children(
        ...members.map((member) =>
          h.li
            .key(member.name)
            .attr("data-slot", "row")
            .children(
              member.name,
              h.span.attr("data-slot", "hint").children(member.role),
              ConnectedPopover(h, {
                key: member.name,
                props: { controller: popover },
                view: (remote) =>
                  remote
                    .trigger(h.button, {
                      payload: member,
                      disabled: member.role === "Owner",
                    })
                    .attrs({
                      "data-size": "sm",
                      "data-variant": "ghost",
                      "aria-label": `Edit ${member.name}`,
                    })
                    .children("Edit"),
              })
            )
        )
      ),
      Popover(h, {
        props: { controller: popover },
        onEmit: (event) => {
          const member = event.args[0] as Member | undefined
          return event._tag === "PayloadChange" && member
            ? Message.Editing({ name: member.name })
            : undefined
        },
        view: (editor) => {
          const placement = { align: "end", sideOffset: 8 } as const
          const member = editor.state.payload as Member | undefined
          return contents(h).children(
            editor.present("content", placement)
              ? editor.content(h.div, placement).children(
                  editor.title(h.h2).children(member?.name ?? ""),
                  editor
                    .description(h.p)
                    .children("Roles decide what they can change."),
                  h.form
                    .attrs({ "data-slot": "stack", method: "dialog" })
                    .on("submit", ({ fields }) =>
                      fields.intent === "save" && member
                        ? Message.Saved({
                            name: member.name,
                            role: fields.role ?? member.role,
                          })
                        : undefined
                    )
                    .children(
                      Field(h, {
                        view: (field) =>
                          field.root(h.div).children(
                            field.label(h.label).children("Role"),
                            member
                              ? field
                                  .control(h.select.key(member.name))
                                  .attr("name", "role")
                                  .children(
                                    ...roles.map((role) =>
                                      role === member.role
                                        ? h.option
                                            .key(role)
                                            .attr("selected", "")
                                            .children(role)
                                        : h.option.key(role).children(role)
                                    )
                                  )
                              : null
                          ),
                      }),
                      h.div.attr("data-slot", "row").children(
                        h.button
                          .attrs({
                            type: "submit",
                            name: "intent",
                            value: "cancel",
                            formnovalidate: "",
                          })
                          .children("Cancel"),
                        h.button
                          .attrs({
                            type: "submit",
                            name: "intent",
                            value: "save",
                            "data-variant": "solid",
                          })
                          .children("Save")
                      )
                    )
                )
              : null
          )
        },
      })
    ),
})

export { Example }
