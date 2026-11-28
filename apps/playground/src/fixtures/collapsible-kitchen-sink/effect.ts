import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Collapsible } from "@ui-sdk/effect/collapsible"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { content, tree, type TreeNode, type Variant } from "./variants"

const GrowMessage = UiSchema.TaggedEnum({
  Added: {},
})

const Grow = Html.component({
  name: "Grow",
  model: Schema.Number,
  message: GrowMessage,
}).make({
  init: () => 1,
  update: ($, message) =>
    GrowMessage.match(message, { Added: () => $.model + 1 }),
  view: (h, lines) =>
    contents(h).children(
      ...Array.from({ length: lines }, (_, index) =>
        h.p.key(String(index)).children(`Line ${index + 1}`)
      ),
      h.button
        .class(`${classes.button} self-start`)
        .on("click", () => GrowMessage.Added())
        .children("Add a line")
    ),
})

// What the panel holds.
function body<Msg>(h: Html.H<Msg>, variant: Variant): View.Children<Msg> {
  if (variant.body === "long") {
    return Array.from({ length: 20 }, (_, index) =>
      h.p.key(String(index)).children(`Line ${index + 1}`)
    )
  }
  if (variant.body === "form") {
    return [
      h.label
        .class("flex flex-col")
        .children(
          content.text,
          h.input
            .class(classes.input)
            .attrs({ value: "Ada", "aria-label": "Name" })
        ),
    ]
  }
  if (variant.body === "grow") {
    return [Grow(h, {})]
  }
  return [content.text]
}

// A folder is a collapsible holding its children. Files are plain rows.
function folder<Msg>(
  h: Html.H<Msg>,
  node: TreeNode,
  env: Env
): View.Children<Msg>[number] {
  if (!node.children) {
    return h.div.key(node.name).class(classes.treeFile).children(node.name)
  }
  const children = node.children
  return Collapsible(h, {
    key: node.name,
    props: {
      onOpenChange: (open: boolean, details: { reason: string }) =>
        env.log(`${node.name} openChange ${open} (${details.reason})`),
      onOpenChangeComplete: (open: boolean) =>
        env.log(`${node.name} openChangeComplete ${open}`),
    },
    view: (collapsible) =>
      collapsible.root(h.div).children(
        collapsible
          .trigger(h.button)
          .class(classes.treeTrigger)
          .children(
            h.span
              .attr("aria-hidden", "true")
              .class(classes.treeChevron)
              .children("▸"),
            `${node.name}/`
          ),
        collapsible.present("panel")
          ? collapsible
              .panel(h.div)
              .class(classes.treePanel)
              .children(...children.map((child) => folder(h, child, env)))
          : null
      ),
  })
}

const VariantMessage = UiSchema.TaggedEnum({
  Set: { open: Schema.Boolean },
  Toggled: {},
})

function variantCollapsible(variant: Variant, env: Env) {
  // Runs before the change, so it can cancel it, and logs it.
  function onOpenChange(
    next: boolean,
    details: { reason: string; cancel: () => void }
  ) {
    if (variant.cancel === (next ? "open" : "close")) {
      details.cancel()
      env.log(`openChange ${next} canceled`)
      return
    }
    env.log(`openChange ${next} (${details.reason})`)
  }

  return Html.component({
    name: "VariantCollapsible",
    model: Schema.Boolean,
    message: VariantMessage,
  }).make({
    init: () => variant.options?.defaultOpen ?? false,
    update: ($, message) =>
      VariantMessage.match(message, {
        Set: ({ open }) => open,
        Toggled: () => !$.model,
      }),
    view: (h, open) => {
      if (variant.body === "tree") {
        return h.div
          .class("w-full rounded-lg border border-neutral-200 bg-white p-2")
          .children(folder(h, tree, env))
      }
      const panel = { ...variant.panel }
      return h.div.class("flex flex-col gap-2").children(
        Collapsible(h, {
          props: {
            ...variant.options,
            controller: env.controller,
            ...(variant.controlled && { open }),
            onOpenChange,
            onOpenChangeComplete: (next: boolean) =>
              env.log(`openChangeComplete ${next}`),
          },
          onEmit: (event) =>
            event._tag === "OpenChange" && variant.controlled
              ? VariantMessage.Set({ open: event.args[0] })
              : undefined,
          view: (collapsible) => {
            const children = [
              content.trigger,
              h.span
                .attr("aria-hidden", "true")
                .class(classes.chevron)
                .children("▾"),
            ]
            const trigger =
              variant.render?.trigger === "div"
                ? collapsible.trigger(h.div)
                : variant.render?.trigger === "link"
                  ? collapsible.trigger(h.a).attr("href", "#collapsible-link")
                  : collapsible.trigger(h.button)
            const inner = h.div
              .class(classes.inner)
              .children(...body(h, variant))
            return collapsible
              .root(h.div)
              .class(classes.root)
              .children(
                trigger.class(classes.trigger).children(...children),
                collapsible.present("panel", panel)
                  ? (variant.render?.panel === "section"
                      ? collapsible.panel(h.section, panel)
                      : collapsible.panel(h.div, panel)
                    )
                      .class(classes.panel(variant.animation))
                      .children(inner)
                  : null
              )
          },
        }),
        variant.controlled
          ? h.div.class("flex items-center gap-2 text-xs").children(
              h.code.class("text-neutral-500").children(`open=${open}`),
              h.button
                .class(classes.button)
                .on("click", () => VariantMessage.Set({ open: true }))
                .children("Open"),
              h.button
                .class(classes.button)
                .on("click", () => VariantMessage.Set({ open: false }))
                .children("Close"),
              h.button
                .class(classes.button)
                .on("click", () => VariantMessage.Toggled())
                .children("Toggle")
            )
          : null
      )
    },
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantCollapsible(variant, env), slot)
  })
  document.title = "Kitchen sink · Effect"
}

export { mount }
