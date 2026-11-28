import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { AlertDialog } from "@ui-sdk/effect/alert-dialog"
import { createDialogController, Dialog } from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { flakyAction, type Variant } from "./variants"

const VariantModel = Schema.Struct({
  open: Schema.Boolean,
  dirty: Schema.Boolean,
})

const VariantMessage = UiSchema.TaggedEnum({
  SetOpen: { open: Schema.Boolean },
  Closed: {},
  Edited: {},
})
type VariantMessage = typeof VariantMessage.Type

type H = Html.H<VariantMessage>
type DialogParts = Parameters<
  NonNullable<Parameters<typeof Dialog>[1]["view"]>
>[0]

// What the dialog holds beside its title, description and buttons.
function body(h: H, variant: Variant): View.Children<VariantMessage> {
  if (variant.body === "text") {
    return []
  }
  if (variant.body === "long") {
    return Array.from({ length: 40 }, (_, index) =>
      h.p.key(String(index)).children(`Line ${index + 1}`)
    )
  }
  if (variant.body === "dialog-form") {
    return [
      h.form
        .attr("method", "dialog")
        .class("mb-4 flex gap-2")
        .children(
          h.button
            .class(classes.button)
            .attr("value", "draft")
            .children("Save draft"),
          h.button
            .class(classes.button)
            .attr("value", "publish")
            .children("Publish")
        ),
    ]
  }
  if (variant.body === "nested") {
    return [
      Dialog(h, {
        view: (nested) => {
          const panel = nested
            .content(h.div)
            .class(classes.content())
            .children(
              nested
                .title(h.h2)
                .class(classes.title)
                .children("Advanced settings"),
              nested.close(h.button).class(classes.button).children("Done")
            )
          return contents(h).children(
            nested
              .trigger(h.button)
              .class(`${classes.trigger} mb-4`)
              .children("Advanced"),
            nested.present("backdrop")
              ? nested.backdrop(h.div).class(classes.backdrop())
              : null,
            nested.present("content")
              ? nested.present("viewport")
                ? nested.viewport(h.div).children(panel)
                : panel
              : null
          )
        },
      }),
    ]
  }
  return [
    h.label.class("mb-4 flex flex-col gap-1").children(
      "Name",
      h.input
        .class(classes.input)
        .attr("value", "Ada")
        .on("input", () => VariantMessage.Edited())
    ),
  ]
}

// One card's dialog, its own component so each keeps its state.
function variantDialog(variant: Variant, env: Env) {
  const controller = env.controller ?? createDialogController()
  const backdrop = variant.backdrop ?? "part"
  return Html.component({
    name: "VariantDialog",
    model: VariantModel,
    message: VariantMessage,
  }).make({
    init: () => ({ open: false, dirty: false }),
    update: ($, message) =>
      VariantMessage.match(message, {
        SetOpen: ({ open }) => $.evolve({ open }),
        Closed: () => $.evolve({ dirty: false }),
        Edited: () => $.evolve({ dirty: true }),
      }),
    view: (h, model) => {
      const root = {
        ...variant.options,
        controller: controller as never,
        container: env.container,
        ...(variant.controlled && { open: model.open }),
        // A changed form refuses dismissals and asks. The Close part always closes.
        ...(variant.guard && { dismissible: !model.dirty }),
        onDismissAttempt: (details: { reason: string }) => {
          env.log(`dismissAttempt (${details.reason})`)
          if (variant.guard && window.confirm("Discard changes?")) {
            void controller.close()
          }
        },
        onOpenChange: (
          next: boolean,
          details: { reason: string; returnValue?: string }
        ) =>
          env.log(
            `openChange ${next} (${details.reason})${details.returnValue ? ` returnValue=${details.returnValue}` : ""}`
          ),
        onOpenChangeComplete: (next: boolean) =>
          env.log(`openChangeComplete ${next}`),
      }
      const onEmit = (event: {
        readonly _tag: string
        readonly args: ReadonlyArray<unknown>
      }) =>
        event._tag === "OpenChange"
          ? variant.controlled
            ? VariantMessage.SetOpen({ open: event.args[0] as boolean })
            : event.args[0]
              ? undefined
              : VariantMessage.Closed()
          : undefined

      // The parts both kinds of dialog have. An alert dialog has no viewport,
      // since it never presents as a sheet.
      const view = (d: DialogParts) => {
        const trigger = { shortcut: variant.shortcut }
        const confirm = {
          value: "confirm",
          ...(variant.action && { action: flakyAction }),
        }
        const panel = d
          .content(h.div, variant.content)
          .class(classes.content(variant.animation, backdrop === "pseudo"))
          .children(
            variant.titled !== false
              ? d.title(h.h2).class(classes.title).children(variant.title)
              : null,
            d
              .description(h.p)
              .class(classes.description)
              .children(variant.note ?? "A dialog."),
            ...(variant.alert ? [] : body(h, variant)),
            h.div.class("flex justify-end gap-2").children(
              variant.alert
                ? null
                : h.button
                    .class(classes.button)
                    .attr("data-save", "")
                    .on("click", () => {
                      env.log("save")
                      return undefined
                    })
                    .children("Save"),
              d
                .close(h.button)
                .class(classes.button)
                .children(variant.alert ? "Cancel" : "Close"),
              variant.alert
                ? (() => {
                    const state = d.stateOf("close", confirm)
                    return d
                      .close(h.button, confirm)
                      .class(classes.danger)
                      .children(
                        state.pending
                          ? "Deleting…"
                          : state.error
                            ? "Retry"
                            : "Delete"
                      )
                  })()
                : null
            )
          )
        return contents(h).children(
          d
            .trigger(h.button, trigger)
            .class(classes.trigger)
            .children(
              variant.trigger ?? "Open",
              variant.shortcut
                ? d
                    .shortcut(h.span, trigger)
                    .class("text-xs text-neutral-500")
                    .children(d.stateOf("shortcut", trigger).text)
                : null
            ),
          backdrop === "part" && d.present("backdrop")
            ? d.backdrop(h.div).class(classes.backdrop(variant.animation))
            : null,
          d.present("content", variant.content)
            ? !variant.alert && d.present("viewport")
              ? d.viewport(h.div).children(panel)
              : panel
            : null
        )
      }

      return h.div.class("flex items-center gap-3").children(
        variant.alert
          ? AlertDialog(h, {
              props: root,
              onEmit,
              view: (d) => view(d as unknown as DialogParts),
            })
          : Dialog(h, { props: root, onEmit, view }),
        variant.controlled
          ? h.label
              .class("flex items-center gap-1.5 text-xs text-neutral-600")
              .children(
                h.input
                  .attr("type", "checkbox")
                  .checked(model.open)
                  .on("change", ({ checked }) =>
                    VariantMessage.SetOpen({ open: checked })
                  ),
                "open"
              )
          : null
      )
    },
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantDialog(variant, env), slot)
  })
  document.title = "Kitchen sink · Effect"
}

export { mount }
