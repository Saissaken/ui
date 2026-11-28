import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { tooltip } from "@ui-sdk/core/tooltip"
import { Popover } from "@ui-sdk/effect/popover"
import { contents, createConnected } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { rows, toolbar, type Variant } from "./variants"

// The adapter has no connected tooltip yet, so the triggers that share one
// tooltip through its controller are made here from the same helper
// `ConnectedPopover` is.
const ConnectedTooltip = createConnected(tooltip, {
  trigger: { type: "button" },
})

const VariantModel = Schema.Struct({
  open: Schema.Boolean,
  copied: Schema.Boolean,
})

const VariantMessage = UiSchema.TaggedEnum({
  SetOpen: { open: Schema.Boolean },
  Copied: {},
  Closed: {},
})
type VariantMessage = typeof VariantMessage.Type

type H = Html.H<VariantMessage>
type TooltipParts = Parameters<
  NonNullable<Parameters<typeof Tooltip>[1]["view"]>
>[0]
type PopoverParts = Parameters<
  NonNullable<Parameters<typeof Popover>[1]["view"]>
>[0]

// The tooltip's panel, with its arrow and shortcut, while it's present.
function content(
  h: H,
  t: TooltipParts,
  variant: Variant,
  env: Env,
  children: (payload: unknown) => View.Input<VariantMessage, any>,
  shortcut = !!(variant.options?.shortcut || variant.partShortcut)
) {
  const props = { sideOffset: 6, ...variant.content, anchor: env.anchor }
  if (!t.present("content", props)) {
    return null
  }
  const keys = { shortcut: variant.partShortcut }
  return t
    .content(h.div, props)
    .class(classes.content(variant.animation))
    .children(
      variant.arrow !== false ? t.arrow(h.div).class(classes.arrow) : null,
      children(t.stateOf("content").payload),
      shortcut
        ? t
            .shortcut(h.span, keys)
            .class(classes.shortcut)
            .children(t.stateOf("shortcut", keys).text)
        : null
    )
}

// The variant's trigger, composed with a link or a popover's trigger when it asks.
function trigger(
  h: H,
  t: TooltipParts,
  variant: Variant,
  press: () => VariantMessage | undefined,
  popover?: PopoverParts
) {
  if (variant.compose === "link") {
    return t
      .trigger(h.a)
      .attr("href", "#docs")
      .class(classes.link)
      .on("click", press)
      .children(variant.trigger ?? null)
  }
  if (popover) {
    return t
      .trigger(popover.trigger(h.button).class(classes.trigger))
      .children(variant.trigger ?? null)
  }
  return t
    .trigger(h.button)
    .class(variant.icon ? classes.iconTrigger : classes.trigger)
    .attrs({
      "aria-label": variant.label,
      "aria-disabled": variant.ariaDisabled ? "true" : undefined,
    })
    .on("click", press)
    .children(
      variant.icon
        ? h.span.attr("aria-hidden", "true").children(variant.trigger ?? null)
        : (variant.trigger ?? "Hover me")
    )
}

// One card's tooltip, its own component so each keeps its state.
function variantTooltip(variant: Variant, env: Env) {
  return Html.component({
    name: "VariantTooltip",
    model: VariantModel,
    message: VariantMessage,
  }).make({
    init: () => ({ open: false, copied: false }),
    update: ($, message) =>
      VariantMessage.match(message, {
        SetOpen: ({ open }) => $.evolve({ open }),
        Copied: () => $.evolve({ copied: true }),
        Closed: () => $.evolve({ copied: false }),
      }),
    view: (h, model) => {
      const root = {
        ...variant.options,
        container: env.container,
        ...(variant.controlled && { open: model.open }),
        onOpenChange: (next: boolean, details: { reason: string }) =>
          env.log(`openChange ${next} (${details.reason})`),
        onOpenChangeComplete: (next: boolean) =>
          env.log(`openChangeComplete ${next}`),
      }
      const onEmit = (event: {
        readonly _tag: string
        readonly args: ReadonlyArray<unknown>
      }) => {
        if (event._tag === "OpenChange" && variant.controlled) {
          return VariantMessage.SetOpen({ open: event.args[0] as boolean })
        }
        if (event._tag === "OpenChangeComplete" && !event.args[0]) {
          return VariantMessage.Closed()
        }
        return undefined
      }
      const press = () => {
        if (variant.ariaDisabled) {
          env.log("press ignored, aria-disabled")
          return undefined
        }
        env.log("press")
        return variant.copy ? VariantMessage.Copied() : undefined
      }

      if (variant.compose === "toolbar") {
        return h.div
          .attrs({ role: "toolbar", "aria-label": "Formatting" })
          .class(classes.toolbar)
          .children(
            ...toolbar.map((item) =>
              Tooltip(h, {
                key: item.text,
                props: { ...root, shortcut: item.shortcut },
                onEmit,
                view: (t) =>
                  contents(h).children(
                    t
                      .trigger(h.button)
                      .class(classes.toolbarButton)
                      .children(
                        h.span.attr("aria-hidden", "true").children(item.icon)
                      ),
                    content(
                      h,
                      t,
                      variant,
                      env,
                      () => item.text,
                      !!item.shortcut
                    )
                  ),
              })
            )
          )
      }

      if (variant.controller) {
        return h.div.class("flex gap-2").children(
          ...rows.map((row) =>
            ConnectedTooltip(h, {
              key: row,
              props: { controller: env.controller! },
              view: (remote) =>
                remote
                  .trigger(h.button, { payload: row })
                  .class(classes.trigger)
                  .children(row),
            })
          ),
          Tooltip(h, {
            props: { ...root, controller: env.controller },
            onEmit,
            view: (t) =>
              content(
                h,
                t,
                variant,
                env,
                (payload) =>
                  `Open ${(payload as string | undefined) ?? "nothing"}`
              ) ?? contents(h),
          })
        )
      }

      if (variant.compose === "in-popover") {
        return Popover(h, {
          props: { container: env.container },
          view: (popover) =>
            contents(h).children(
              popover
                .trigger(h.button)
                .class(classes.trigger)
                .children(variant.trigger ?? null),
              popover.present("content", { sideOffset: 8 })
                ? popover
                    .content(h.div, { sideOffset: 8 })
                    .class(classes.popover)
                    .children(
                      popover
                        .title(h.h2)
                        .class(classes.popoverTitle)
                        .children("Formatting"),
                      h.div.class("flex gap-2").children(
                        Tooltip(h, {
                          props: root,
                          onEmit,
                          view: (t) =>
                            contents(h).children(
                              t
                                .trigger(h.button)
                                .class(classes.button)
                                .children("Help"),
                              content(
                                h,
                                t,
                                variant,
                                env,
                                () => "Opens the help center"
                              )
                            ),
                        }),
                        popover
                          .close(h.button)
                          .class(classes.button)
                          .children("Close")
                      )
                    )
                : null
            ),
        })
      }

      const text = model.copied ? "Copied" : (variant.text ?? variant.title)
      const tip = (popover?: PopoverParts) =>
        Tooltip(h, {
          props: root,
          onEmit,
          view: (t) =>
            contents(h).children(
              trigger(h, t, variant, press, popover),
              content(h, t, variant, env, () => text)
            ),
        })

      return h.div.class("flex items-center gap-3").children(
        variant.compose === "popover-trigger"
          ? Popover(h, {
              props: {
                container: env.container,
                onOpenChange: (next, details) =>
                  env.log(`popover openChange ${next} (${details.reason})`),
              },
              view: (popover) =>
                contents(h).children(
                  tip(popover),
                  popover.present("content", { sideOffset: 8 })
                    ? popover
                        .content(h.div, { sideOffset: 8 })
                        .class(classes.popover)
                        .children(
                          popover
                            .title(h.h2)
                            .class(classes.popoverTitle)
                            .children("Profile settings"),
                          popover
                            .close(h.button)
                            .class(classes.button)
                            .children("Close")
                        )
                    : null
                ),
            })
          : tip(),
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
    void mountEffect(variantTooltip(variant, env), slot)
  })
  document.title = "Tooltip kitchen sink · Effect"
}

export { mount }
