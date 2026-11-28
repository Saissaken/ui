import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { selectAllKey } from "@ui-sdk/core/renderer"
import { contents } from "@ui-sdk/effect/primitive"
import { type ListData, Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, show, type Env } from "./shell"
import {
  countryOptions,
  defaultValueOf,
  listOf,
  recentItems,
  sampleValue,
  valuePlaceholder,
  type Variant,
} from "./variants"

type SelectParts = Parameters<
  NonNullable<Parameters<typeof Select>[1]["view"]>
>[0]

const VariantMessage = UiSchema.TaggedEnum({
  SetValue: { value: Schema.Unknown },
  SetOpen: { open: Schema.Boolean },
})
type VariantMessage = typeof VariantMessage.Type
type H = Html.H<VariantMessage>

// An item with its check and its text, whose search matches are marked.
function item(
  h: H,
  select: SelectParts,
  variant: Variant,
  entry: { value: unknown; label: string; disabled?: boolean | undefined },
  group: string | undefined
) {
  // Keyed by the item's key, since values may be objects.
  const key = select.api.internal.keyOf(entry.value)
  const text = { id: `${key}-text`, text: entry.label }
  const indicator = {
    item: key,
    id: `${key}-indicator`,
    keepMounted: variant.indicatorKeepMounted,
  }
  return select
    .item(h.div.key(key), {
      value: entry.value,
      label: entry.label,
      disabled: entry.disabled,
      ...(group && { group }),
    })
    .class(classes.item)
    .children(
      select.present("item-indicator", indicator)
        ? select
            .itemIndicator(h.span, indicator)
            .class(classes.indicator)
            .children("✓")
        : null,
      select
        .itemText(h.span, text)
        .class(
          "[&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:underline"
        )
        .children(
          ...select
            .stateOf("item-text", text)
            .segments.map(({ text, match }, index) =>
              match ? h.mark.key(String(index)).children(text) : text
            )
        )
    )
}

// A select-all option, for the whole list or for one group.
function selectAll(
  h: H,
  select: SelectParts,
  group?: { id: string; label: string }
) {
  const props = { id: selectAllKey(group?.id) }
  return select.present("select-all", props)
    ? select
        .selectAll(h.div.key(props.id), props)
        .class(classes.selectAll)
        .children(group ? `All ${group.label}` : "Select all")
    : null
}

// Item, group and separator parts for a list: the variant's own, or what a
// data select shows.
function items(
  h: H,
  select: SelectParts,
  variant: Variant,
  list: ListData<any>,
  group?: string
): View.Children<VariantMessage> {
  return list.map((entry, index) => {
    if (typeof entry === "string") {
      return null
    }
    if ("type" in entry && entry.type === "separator") {
      return select
        .separator(h.div.key(`separator-${index}`))
        .class(classes.separator)
    }
    if ("type" in entry && entry.type === "group") {
      const id = `group-${entry.label ?? index}`
      return select.group(h.div.key(id), { id }).children(
        select
          .groupLabel(h.div, { id, group: id })
          .class(classes.groupLabel)
          .children(entry.label ?? null),
        variant.selectAll
          ? selectAll(h, select, { id, label: entry.label ?? "" })
          : null,
        ...items(h, select, variant, entry.items, id)
      )
    }
    return item(
      h,
      select,
      variant,
      entry as { value: unknown; label: string; disabled?: boolean },
      group
    )
  })
}

function variantSelect(variant: Variant, env: Env) {
  const initial =
    defaultValueOf(variant) ?? (variant.options?.multiple ? [] : null)
  const data = variant.mode === "data"
  const list = listOf(variant) as ListData<any>
  const { defaultValue: _defaultValue, ...options } = variant.options ?? {}
  const valueProps = {
    placeholder: valuePlaceholder(variant),
    maxLabels: variant.max,
  }

  return Html.component({
    name: "VariantSelect",
    model: Schema.Struct({ value: Schema.Unknown, open: Schema.Boolean }),
    message: VariantMessage,
  }).make({
    init: () => ({ value: initial, open: false }),
    update: ($, message) =>
      VariantMessage.match(message, {
        SetValue: ({ value }) => $.evolve({ value }),
        SetOpen: ({ open }) => $.evolve({ open }),
      }),
    view: (h, model) =>
      contents(h).children(
        Select(h, {
          props: {
            ...options,
            ...(variant.list === "countries" && countryOptions),
            ...(variant.controlled === "value"
              ? { value: model.value }
              : { defaultValue: defaultValueOf(variant) }),
            ...(variant.controlled === "open" && { open: model.open }),
            items: data ? list : undefined,
            emptyItems: variant.recent ? recentItems : undefined,
            controller: env.controller,
            container: env.container,
            onValueChange: (next, details) =>
              env.log(`valueChange ${show(next)} (${details.reason})`),
            onOpenChange: (next, details) =>
              env.log(`openChange ${next} (${details.reason})`),
            onOpenChangeComplete: (next) =>
              env.log(`openChangeComplete ${next}`),
            onHighlight: (next, details) =>
              env.log(`highlight ${show(next)} #${details.index}`),
          },
          onEmit: (event) => {
            if (
              event._tag === "ValueChange" &&
              variant.controlled === "value"
            ) {
              return VariantMessage.SetValue({ value: event.args[0] })
            }
            if (event._tag === "OpenChange" && variant.controlled === "open") {
              return VariantMessage.SetOpen({ open: event.args[0] })
            }
            return undefined
          },
          view: (select) => {
            const contentProps = { ...variant.content, anchor: env.anchor }
            const shown = (): View.Children<VariantMessage> =>
              data
                ? items(
                    h,
                    select,
                    variant,
                    select.stateOf("content").items as ListData<any>
                  )
                : [
                    variant.selectAll && variant.list !== "grouped"
                      ? selectAll(h, select)
                      : null,
                    ...items(h, select, variant, list),
                  ]
            let content: View.Input<VariantMessage, any> = null
            if (select.present("content", contentProps)) {
              content = variant.search
                ? select
                    .content(h.div, contentProps)
                    .class(classes.content(variant.animation))
                    .children(
                      select
                        .input(h.input)
                        .class(classes.search)
                        .attrs({
                          "aria-label": "Search",
                          placeholder: "Search…",
                        }),
                      select.present("empty")
                        ? select
                            .empty(h.div)
                            .class(classes.empty)
                            .children(
                              select.stateOf("empty").empty
                                ? "Nothing found"
                                : null
                            )
                        : null,
                      select.list(h.div).children(...shown())
                    )
                : select
                    .content(h.div, contentProps)
                    .class(classes.content(variant.animation, variant.arrow))
                    .children(
                      !data && variant.arrow && select.present("arrow")
                        ? select.arrow(h.div).class(classes.arrow)
                        : null,
                      ...shown()
                    )
            }
            const clear = { keepMounted: variant.clear === "keep-mounted" }
            const value = select.stateOf("value", valueProps)
            return contents(h).children(
              select.label(h.div).class(classes.label).children(variant.title),
              select
                .trigger(h.button, { disabled: variant.triggerDisabled })
                .class(classes.trigger)
                .children(
                  // The value's own placeholder, unless the variant shows the
                  // select's.
                  select
                    .value(h.span, valueProps)
                    .class(classes.value)
                    .children(
                      value.placeholder
                        ? (valueProps.placeholder ??
                            select.state.placeholder ??
                            null)
                        : value.label
                    ),
                  h.span
                    .class(classes.chevron)
                    .attr("aria-hidden", "true")
                    .children("▾")
                ),
              variant.clear && select.present("clear", clear)
                ? select
                    .clear(h.button, clear)
                    .class(classes.clear)
                    .children("Clear")
                : null,
              content && select.present("viewport")
                ? select.viewport(h.div).children(content)
                : content,
              select.formInput(h.textarea),
              ...(select.state.multiple
                ? (select.api.internal.serialized() as string[]).map((key) =>
                    select.valueInput(h.input.key(key), { id: key, value: key })
                  )
                : [])
            )
          },
        }),
        variant.controlled === "value"
          ? h.span
              .class("text-xs text-neutral-600")
              .children(`value: ${show(model.value)}`)
          : null,
        variant.controlled === "value"
          ? h.button
              .attr("type", "button")
              .class(classes.button)
              .on("click", () =>
                VariantMessage.SetValue({ value: sampleValue(variant) })
              )
              .children("Set")
          : null,
        variant.controlled === "value"
          ? h.button
              .attr("type", "button")
              .class(classes.button)
              .on("click", () => VariantMessage.SetValue({ value: null }))
              .children("Null")
          : null,
        variant.controlled === "open"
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
      ),
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantSelect(variant, env), slot)
  })
  document.title = "Select kitchen sink · Effect"
}

export { mount }
