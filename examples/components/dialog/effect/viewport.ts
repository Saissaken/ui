import { Html } from "effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const paragraphs = [
  "These terms govern your use of the service. By creating an account, you agree to them and to the privacy policy that explains how we handle your data.",
  "You're responsible for the content you upload and for keeping your password safe. Tell us right away if you think someone else has used your account.",
  "We may change the service, and these terms, as the product grows. When a change affects you, we'll let you know by email at least 30 days before it takes effect.",
  "You can stop using the service at any time. We'll keep your data for 30 days after you close your account, so you can export it, and then delete it.",
  "The service is provided as is. To the extent the law allows, we aren't liable for indirect damages, lost profits or lost data.",
  "If you have questions about these terms, write to us. We read every message and reply within two working days.",
]

const viewport = { placed: true }
const content = { initialFocus: "content" } as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Dialog(h, {
      view: (dialog) =>
        contents(h).children(
          dialog.trigger(h.button).children("Read Terms"),
          dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
          dialog.present("viewport", viewport)
            ? dialog
                .viewport(h.div, viewport)
                .children(
                  dialog.present("content", content)
                    ? dialog
                        .content(h.div, content)
                        .children(
                          h.div
                            .attr("data-slot", "stack")
                            .children(
                              dialog.title(h.h2).children("Terms of service"),
                              dialog
                                .description(h.p)
                                .children("Please read before you continue.")
                            ),
                          h.div
                            .attr("data-slot", "scroll")
                            .children(
                              ...paragraphs.map((paragraph, index) =>
                                h.p.key(String(index)).children(paragraph)
                              )
                            ),
                          h.div
                            .attr("data-slot", "row")
                            .children(
                              dialog.close(h.button).children("Decline"),
                              dialog
                                .close(h.button, { value: "accept" })
                                .attr("data-variant", "solid")
                                .children("Accept")
                            )
                        )
                    : null
                )
            : null
        ),
    }),
})

export { Example }
