import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  ConnectedDialog,
  createDialogController,
  Dialog,
} from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

type Invoice = {
  id: string
  customer: string
  amount: string
  status: "Paid" | "Due"
}

const invoices: Invoice[] = [
  { id: "INV-001", customer: "Acme", amount: "$250.00", status: "Paid" },
  { id: "INV-002", customer: "Globex", amount: "$150.00", status: "Due" },
  { id: "INV-003", customer: "Initech", amount: "$350.00", status: "Due" },
]

const reminder = createDialogController<Invoice, "send">()

const Message = UiSchema.TaggedEnum({
  RemindedFromCode: {},
  Logged: { text: Schema.String },
})

const RemindFromCode = Command.make("RemindFromCode", {}, () =>
  Effect.promise(() => reminder.open({ payload: invoices[2] })).pipe(
    Effect.map(({ reason, returnValue }) =>
      Message.Logged({
        text:
          returnValue === "send"
            ? "Reminder sent from code"
            : `Closed (${reason})`,
      })
    )
  )
)

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      RemindedFromCode: () => $.run(RemindFromCode.make({})),
      Logged: ({ text }) => $.emit(log(text)),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => Message.RemindedFromCode())
          .children("Open from Code")
      ),
      h.ul.attr("data-slot", "list").children(
        ...invoices.map((invoice) =>
          h.li
            .key(invoice.id)
            .attr("data-slot", "row")
            .children(
              invoice.customer,
              h.span
                .attr("data-slot", "hint")
                .children(`${invoice.amount} · ${invoice.status}`),
              ConnectedDialog(h, {
                key: invoice.id,
                props: { controller: reminder },
                view: (remote) =>
                  remote
                    .trigger(h.button, {
                      payload: invoice,
                      disabled: invoice.status === "Paid",
                    })
                    .attr("aria-label", `Remind ${invoice.customer}`)
                    .children("Remind"),
              })
            )
        )
      ),
      Dialog(h, {
        props: { controller: reminder },
        onEmit: (event) =>
          event._tag === "OpenChange" &&
          !event.args[0] &&
          event.args[1].returnValue === "send"
            ? Message.Logged({ text: "Reminder sent" })
            : undefined,
        view: (dialog) => {
          const invoice = dialog.state.payload as Invoice | undefined
          return contents(h).children(
            dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
            dialog.present("content")
              ? dialog
                  .content(h.div)
                  .children(
                    h.div
                      .attr("data-slot", "stack")
                      .children(
                        dialog
                          .title(h.h2)
                          .children(`Remind ${invoice?.customer ?? ""}`),
                        dialog
                          .description(h.p)
                          .children(
                            `${invoice?.id ?? ""} for ${invoice?.amount ?? ""} is due. We'll email the billing contact.`
                          )
                      ),
                    h.div
                      .attr("data-slot", "row")
                      .children(
                        dialog.close(h.button).children("Cancel"),
                        dialog
                          .close(h.button, { value: "send" })
                          .attr("data-variant", "solid")
                          .children("Send reminder")
                      )
                  )
              : null
          )
        },
      })
    ),
})

export { Example }
