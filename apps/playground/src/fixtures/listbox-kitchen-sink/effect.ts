import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import {
  createListboxController,
  Listbox,
  type ListboxController,
  type ListData,
} from "@ui-sdk/effect/listbox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import {
  describe,
  groups,
  toppings,
  variantData,
  type Variant,
} from "./variants"

type Parts = Parameters<NonNullable<Parameters<typeof Listbox>[1]["view"]>>[0]
type Entry = { value: unknown; label: string; disabled?: boolean }

function leaf<Msg>(h: Html.H<Msg>) {
  return h.svg
    .attrs({
      "aria-hidden": "true",
      viewBox: "0 0 24 24",
      class: "size-3.5",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
    })
    .children(h.path.attr("d", "M5 19c8 0 14-6 14-14C11 5 5 11 5 19Zm0 0 7-7"))
}

// Keyed by label, since data values may be objects.
function item<Msg>(
  h: Html.H<Msg>,
  listbox: Parts,
  { value, label, disabled }: Entry,
  link = false,
  group?: string
) {
  // The icon and the indicator name their item by its key, which for an
  // object value is the one the listbox gives it.
  const key = (
    listbox.api as unknown as {
      internal: { keyOf: (value: unknown) => string }
    }
  ).internal.keyOf(value)
  const icon = { item: key, id: `${key}-icon` }
  const indicator = { item: key, id: `${key}-indicator` }
  const props = { value, disabled, group }
  return (
    link
      ? listbox.item(h.a.key(label), props).attr("href", `#${String(value)}`)
      : listbox.item(h.div.key(label), props)
  )
    .class(classes.item)
    .children(
      listbox.itemIcon(h.span, icon).class(classes.icon).children(leaf(h)),
      label,
      listbox.present("item-indicator", indicator)
        ? listbox
            .itemIndicator(h.span, indicator)
            .class(classes.indicator)
            .children("✓")
        : null
    )
}

// The composed items: the toppings, or their groups.
function items<Msg>(
  h: Html.H<Msg>,
  listbox: Parts,
  variant: Variant
): View.Children<Msg> {
  if (variant.items !== "grouped") {
    return toppings.map((entry) => item(h, listbox, entry, variant.links))
  }
  return groups.flatMap((group, index) => {
    const id = `group-${index}`
    return [
      index > 0
        ? listbox
            .separator(h.div.key(`separator-${index}`))
            .class(classes.separator)
        : null,
      listbox
        .group(h.div.key(id), { id })
        .class(classes.group)
        .children(
          listbox
            .groupLabel(h.div, { id, group: id })
            .class(classes.groupLabel)
            .children(group.label),
          ...group.items.map((entry) => item(h, listbox, entry, false, id))
        ),
    ]
  })
}

// A data listbox's items, from its state.
function dataItems<Msg>(
  h: Html.H<Msg>,
  listbox: Parts,
  list: ListData<unknown>,
  group?: string
): View.Children<Msg> {
  return list.map((entry, index) => {
    if (typeof entry === "string") {
      return item(h, listbox, { value: entry, label: entry }, false, group)
    }
    const node = entry as
      | Entry
      | { type: "separator" }
      | { type: "group"; label: string; items: ListData<unknown> }
    if ("type" in node && node.type === "separator") {
      return listbox
        .separator(h.div.key(`separator-${index}`))
        .class(classes.separator)
    }
    if ("type" in node && node.type === "group") {
      const id = `group-${node.label}`
      return listbox
        .group(h.div.key(id), { id })
        .class(classes.group)
        .children(
          listbox
            .groupLabel(h.div, { id, group: id })
            .class(classes.groupLabel)
            .children(node.label),
          ...dataItems(h, listbox, node.items, id)
        )
    }
    return item(h, listbox, node as Entry, false, group)
  })
}

const VariantMessage = UiSchema.TaggedEnum({
  Changed: { value: Schema.Unknown },
  Logged: {},
})

function variantListbox(
  variant: Variant,
  env: Env,
  controller: ListboxController<string, true> | undefined
) {
  const { fieldDisabled, ...options } = (variant.options ?? {}) as Record<
    string,
    any
  >
  // The same data from one render to the next.
  const data = variant.data ? variantData(variant) : undefined

  function onValueChange(
    next: unknown,
    details: { reason: string; source?: string; cancel: () => void }
  ) {
    if (variant.cancel) {
      details.cancel()
      return
    }
    env.log(
      `valueChange ${describe(next)} (${details.reason}, ${details.source})`
    )
  }

  return Html.component({
    name: "VariantListbox",
    model: Schema.Unknown,
    message: VariantMessage,
  }).make({
    init: () => (options.multiple ? [] : null),
    update: ($, message) =>
      VariantMessage.match(message, {
        Changed: ({ value }) => value,
        Logged: () => $.model,
      }),
    view: (h, value) => {
      const listbox = Listbox(h, {
        props: {
          ...options,
          ...(variant.controlled && { value }),
          controller,
          items: data as ListData<unknown> | undefined,
          onValueChange,
        },
        onEmit: (event) =>
          event._tag === "ValueChange" && variant.controlled
            ? VariantMessage.Changed({ value: event.args[0] })
            : undefined,
        view: (listbox) => {
          // With `multiple`, one hidden input per value beside the one for the field.
          const serialized = listbox.state.multiple
            ? (
                listbox.api as unknown as {
                  internal: { serialized: () => string[] }
                }
              ).internal.serialized()
            : []
          const root = listbox.root(h.div).class(classes.root)
          return contents(h).children(
            (variant.field
              ? root
              : root.attr("aria-label", "Toppings")
            ).children(
              ...(variant.data
                ? dataItems(h, listbox, listbox.state.items ?? [])
                : items(h, listbox, variant))
            ),
            listbox.formInput(h.textarea),
            ...serialized.map((key) =>
              listbox.valueInput(h.input.key(key), { id: key, value: key })
            )
          )
        },
      })
      if (variant.field) {
        return Field(h, {
          props: { disabled: !!fieldDisabled },
          view: (field) =>
            field
              .root(h.div)
              .class("flex flex-col gap-1.5")
              .children(
                field.label(h.label).class(classes.label).children("Toppings"),
                listbox,
                field
                  .description(h.p)
                  .class(classes.description)
                  .children("Pick what goes on top.")
              ),
        })
      }
      if (!variant.form) {
        return listbox
      }
      return h.form
        .class("flex flex-col items-start gap-2")
        .on("submit", ({ entries }) => {
          env.log(
            `submit ${new URLSearchParams(entries as [string, string][]).toString()}`
          )
          return VariantMessage.Logged()
        })
        .on("reset", () => {
          env.log("reset")
          return undefined
        })
        .children(
          listbox,
          h.div
            .class("flex gap-2")
            .children(
              h.button.class(classes.button).children("Submit"),
              h.button
                .attr("type", "reset")
                .class(classes.control)
                .children("Reset")
            )
        )
    },
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    const controller = variant.controller
      ? createListboxController<string, true>()
      : undefined
    if (controller) {
      env.controls([
        ["selectAll()", () => controller.selectAll()],
        ["clear()", () => controller.clear()],
        ['setValue(["onion"])', () => controller.setValue(["onion"])],
        ["getValue()", () => controller.getValue()],
        ["focus()", () => controller.focus()],
      ])
    }
    void mountEffect(variantListbox(variant, env, controller), slot)
  })
  document.title = "Kitchen sink · Effect"
}

export { mount }
