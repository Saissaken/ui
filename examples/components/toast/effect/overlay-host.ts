import { Command, Subscription, UiSchema } from "@effect/ui"
import { Html, HtmlCommand } from "@effect/ui/html"
import {
  AlertDialog,
  type ConfirmOptions,
  createConfirm,
} from "@ui-sdk/effect/alert-dialog"
import { createOverlays, OverlayHost } from "@ui-sdk/effect/overlays"
import { contents } from "@ui-sdk/effect/primitive"
import { createToaster } from "@ui-sdk/effect/toast"
import { Effect, Schema, Stream } from "effect"

const projects = ["Acme", "Globex", "Initech"]

const overlays = createOverlays()
const toast = createToaster({ overlays })
const confirm = createConfirm({ overlays })

const DismissOnLeave = Subscription.make(
  "dismiss-on-leave",
  Stream.callback<never>(() =>
    Effect.acquireRelease(Effect.void, () => Effect.sync(() => toast.dismiss()))
  )
)

const Reset = Html.ref("Reset", "button")
const Remove = Html.ref("Remove", "button")

const Message = UiSchema.TaggedEnum({
  Reset: {},
  Asked: { name: Schema.String },
  Deleted: { name: Schema.String },
  Kept: {},
})

const Ask = Command.make("Ask", { args: { name: Schema.String } }, ({ name }) =>
  Effect.promise(() =>
    confirm({
      title: `Delete ${name}?`,
      description:
        "The project and its files will be deleted for everyone on your team.",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    })
  ).pipe(
    Effect.map((yes) => (yes ? Message.Deleted({ name }) : Message.Kept()))
  )
)

const Announce = Command.make(
  "Announce",
  { args: { name: Schema.String } },
  ({ name }) =>
    Effect.sync(() => {
      toast.success(`${name} deleted`, { priority: "assertive" })
    }).pipe(Effect.as(Message.Kept()))
)

const Example = Html.component({
  name: "Example",
  model: Schema.Array(Schema.String),
  message: Message,
}).make({
  init: () => projects,
  update: ($, message) =>
    Message.match(message, {
      Reset: () => $.set(projects),
      Asked: ({ name }) => $.run(Ask.make({ name })),
      Deleted: ({ name }) => {
        const index = $.model.indexOf(name)
        const next = $.model[index + 1] ?? $.model[index - 1]
        return $.set($.model.filter((project) => project !== name))
          .run(
            Command.asNoop(
              HtmlCommand.Focus.make({
                ref: next === undefined ? Reset : Remove.at(next),
              })
            )
          )
          .run(Announce.make({ name }))
      },
      Kept: () => $.model,
    }),
  subscriptions: () => [DismissOnLeave],
  view: (h, list) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .ref(Reset)
          .attr("type", "button")
          .on("click", () => Message.Reset())
          .children("Reset Projects")
      ),
      h.ul.attrs({ "data-slot": "list", "aria-label": "Projects" }).children(
        ...list.map((name) =>
          h.li
            .key(name)
            .attr("data-slot", "row")
            .children(
              name,
              h.button
                .ref(Remove.at(name))
                .attrs({
                  type: "button",
                  "data-size": "sm",
                  "aria-label": `Delete ${name}`,
                })
                .on("click", () => Message.Asked({ name }))
                .children("Delete")
            )
        ),
        list.length === 0
          ? h.li
              .key("empty")
              .attr("data-slot", "row")
              .children("All projects deleted.")
          : null
      ),
      OverlayHost(h, {
        key: "host",
        props: {
          overlays,
          renderToast: (h, region, { toast: item }) => {
            const part = { id: item.id }
            return region.root(h.li.key(item.id), part).children(
              h.svg
                .attrs({
                  viewBox: "0 0 24 24",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                  "data-show": "success",
                  "aria-hidden": "true",
                })
                .children(
                  h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
                  h.path.attr("d", "m16 9-5.5 5.5L8 12")
                ),
              item.title != null
                ? region.title(h.div, part).children(String(item.title))
                : null
            )
          },
        },
      }),
      AlertDialog(h, {
        key: "confirm",
        props: { controller: confirm.controller },
        view: (alert) => {
          const asked = alert.state.payload as ConfirmOptions | undefined
          return contents(h).children(
            alert.present("backdrop") ? alert.backdrop(h.div) : null,
            alert.present("content")
              ? alert.content(h.div).children(
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      alert.title(h.h2).children(String(asked?.title ?? "")),
                      alert
                        .description(h.p)
                        .children(String(asked?.description ?? ""))
                    ),
                  h.div.attr("data-slot", "row").children(
                    alert
                      .close(h.button)
                      .children(String(asked?.cancelLabel ?? "")),
                    alert
                      .close(h.button, { value: "confirm" })
                      .attr("data-variant", "solid")
                      .children(String(asked?.confirmLabel ?? ""))
                  )
                )
              : null
          )
        },
      })
    ),
})

export { Example }
