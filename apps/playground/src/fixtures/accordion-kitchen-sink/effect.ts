import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Accordion } from "@ui-sdk/effect/accordion"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { itemsOf, kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

type Item = ReturnType<typeof itemsOf>[number]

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
    h.div.class("flex flex-col gap-1").children(
      ...Array.from({ length: lines }, (_, index) =>
        h.p.key(String(index)).children(`Line ${index + 1}`)
      ),
      h.button
        .class(`${classes.button} self-start`)
        .on("click", () => GrowMessage.Added())
        .children("Add a line")
    ),
})

// An accordion in every item, two levels deep. Events are logged with the item's path.
function nested<Msg>(
  h: Html.H<Msg>,
  env: Env,
  path: string,
  depth = 1
): View.Node<Msg> {
  return Accordion(h, {
    props: { multiple: true },
    view: (acc) =>
      acc
        .root(h.div)
        .class(classes.root)
        .children(
          ...["One", "Two"].map((label) => {
            const value = { value: label }
            return acc
              .item(h.div.key(label), {
                value: label,
                onOpenChange: (open: boolean) =>
                  env.log(`${path}/${label} openChange ${open}`),
                onOpenChangeComplete: (open: boolean) =>
                  env.log(`${path}/${label} openChangeComplete ${open}`),
              })
              .children(
                acc
                  .header(h.h3, value)
                  .class(classes.header)
                  .children(
                    acc
                      .trigger(h.button, value)
                      .class(classes.trigger)
                      .children(`Level ${depth}, ${label.toLowerCase()}`)
                  ),
                acc.present("panel", value)
                  ? acc
                      .panel(h.div, value)
                      .class(classes.panel())
                      .children(
                        h.div
                          .class(classes.inner)
                          .children(
                            depth < 2
                              ? nested(h, env, `${path}/${label}`, depth + 1)
                              : `Inside ${path}/${label}.`
                          )
                      )
                  : null
              )
          })
        ),
  })
}

// What the second item's panel holds.
function body<Msg>(
  h: Html.H<Msg>,
  variant: Variant,
  content: string,
  env: Env
): View.Children<Msg> {
  switch (variant.body) {
    case "long":
      return Array.from({ length: 20 }, (_, index) =>
        h.p.key(String(index)).children(`Line ${index + 1}`)
      )
    case "form":
      return [
        h.label
          .class("flex flex-col")
          .children(
            content,
            h.input
              .class(classes.input)
              .attrs({ "aria-label": "Name", value: "Ada" })
          ),
      ]
    case "nested":
      return [
        Accordion(h, {
          view: (acc) =>
            acc
              .root(h.div)
              .class(classes.root)
              .children(
                ...["Nested one", "Nested two"].map((label) => {
                  const value = { value: label }
                  return acc.item(h.div.key(label), value).children(
                    acc
                      .header(h.h3, value)
                      .class(classes.header)
                      .children(
                        acc
                          .trigger(h.button, value)
                          .class(classes.trigger)
                          .children(label)
                      ),
                    acc.present("panel", value)
                      ? acc
                          .panel(h.div, value)
                          .class(classes.panel())
                          .children(
                            h.div
                              .class(classes.inner)
                              .children(`Inside ${label.toLowerCase()}.`)
                          )
                      : null
                  )
                })
              ),
        }),
      ]
    case "nested-deep":
      return [nested(h, env, "b")]
    case "grow":
      return [Grow(h, {})]
    default:
      return [content]
  }
}

// One card's accordion. Each card mounts its own root, as the other
// frameworks' do, so the variant and its log are closed over.
function variantAccordion(variant: Variant, env: Env) {
  const VariantModel = Schema.Struct({
    list: Schema.Array(
      Schema.Struct({
        value: Schema.String,
        label: Schema.String,
        content: Schema.String,
      })
    ),
    value: Schema.Array(Schema.String),
  })

  const VariantMessage = UiSchema.TaggedEnum({
    Changed: { value: Schema.Array(Schema.String) },
    Reversed: {},
    Set: { value: Schema.Array(Schema.String) },
  })

  // Runs before the change: cancels the one the variant names, and logs.
  function onValueChange(
    next: string[],
    details: { cancel: () => void; reason: string }
  ) {
    if (variant.cancel && next.includes(variant.cancel)) {
      details.cancel()
      env.log(`valueChange ${JSON.stringify(next)} canceled`)
      return
    }
    env.log(`valueChange ${JSON.stringify(next)} (${details.reason})`)
  }

  return Html.component({
    name: "VariantAccordion",
    model: VariantModel,
    message: VariantMessage,
  }).make({
    init: () => ({
      list: itemsOf(variant),
      value: variant.options?.defaultValue ?? [],
    }),
    update: ($, message) =>
      VariantMessage.match(message, {
        Changed: ({ value }) =>
          variant.controlled ? $.evolve({ value }) : $.model,
        Reversed: () => $.evolve({ list: [...$.model.list].reverse() }),
        Set: ({ value }) => $.evolve({ value }),
      }),
    view: (h, model) =>
      h.div.class("flex flex-col gap-2").children(
        Accordion(h, {
          props: {
            ...variant.options,
            controller: env.controller,
            ...(variant.controlled && { value: [...model.value] }),
            onValueChange,
          },
          onEmit: (event) =>
            event._tag === "ValueChange"
              ? VariantMessage.Changed({ value: event.args[0] })
              : undefined,
          view: (acc) =>
            acc
              .root(h.div)
              .class(classes.root)
              .children(
                ...model.list.map((item: Item, index) => {
                  const value = { value: item.value }
                  const trigger = {
                    value: item.value,
                    disabled: variant.disabledTriggers?.includes(item.value),
                  }
                  const panel = {
                    value: item.value,
                    ...(index === 1 && variant.panel),
                  }
                  const chevron = h.span
                    .attr("aria-hidden", "true")
                    .class(classes.chevron)
                    .children("▾")
                  return acc
                    .item(h.div.key(item.value), {
                      value: item.value,
                      disabled: variant.disabledItems?.includes(item.value),
                      onOpenChange: (
                        open: boolean,
                        details: { cancel: () => void; canceled: boolean }
                      ) => {
                        if (variant.itemCancel === item.value) {
                          details.cancel()
                        }
                        env.log(
                          `${item.value} openChange ${open}${details.canceled ? " canceled" : ""}`
                        )
                      },
                      onOpenChangeComplete: (open: boolean) =>
                        env.log(`${item.value} openChangeComplete ${open}`),
                    })
                    .class(classes.item)
                    .children(
                      acc
                        .header(h.h3, value)
                        .class(classes.header)
                        .children(
                          acc
                            .trigger(h.button, trigger)
                            .class(classes.trigger)
                            .children(
                              item.label,
                              // The index comes from the trigger's state.
                              variant.index
                                ? h.span
                                    .class(classes.index)
                                    .children(
                                      `#${acc.stateOf("trigger", trigger).index}`
                                    )
                                : null,
                              chevron
                            )
                        ),
                      acc.present("panel", panel)
                        ? acc
                            .panel(h.div, panel)
                            .class(classes.panel(variant.animation))
                            .children(
                              h.div
                                .class(classes.inner)
                                .children(
                                  ...(index === 1
                                    ? body(h, variant, item.content, env)
                                    : [item.content])
                                )
                            )
                        : null
                    )
                })
              ),
        }),
        variant.index
          ? h.button
              .class(`${classes.button} self-start`)
              .on("click", () => VariantMessage.Reversed())
              .children("Reverse items")
          : null,
        variant.controlled
          ? h.div.class("flex items-center gap-2 text-xs").children(
              h.code
                .class("text-neutral-500")
                .children(JSON.stringify(model.value)),
              h.button
                .class("rounded border border-neutral-200 px-2 py-1")
                .on("click", () => VariantMessage.Set({ value: [] }))
                .children("Collapse all"),
              h.button
                .class("rounded border border-neutral-200 px-2 py-1")
                .on("click", () =>
                  VariantMessage.Set({
                    value: model.list.map((item) => item.value),
                  })
                )
                .children("Expand all")
            )
          : null
      ),
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantAccordion(variant, env), slot)
  })
  document.title = "Kitchen sink · Effect"
}

export { mount }
