import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createAsyncOptions } from "@ui-sdk/effect/async-options"
import { Combobox, comboboxChips, comboboxCreate, comboboxSelectAll, formInputs, type ListData } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, show, type Env } from "./shell"
import {
  createHandler,
  defaultValueOf,
  filterOf,
  listOf,
  objectOptions,
  recentCountries,
  sampleValue,
  search,
  type Variant,
} from "./variants"

const ComboboxWithChipsAndCreateAndSelectAll = Combobox.with(comboboxChips, comboboxCreate, comboboxSelectAll)

const Status = Schema.Literals(["idle", "loading", "error"])

const FixtureModel = Schema.Struct({
  value: Schema.Unknown,
  open: Schema.Boolean,
  query: Schema.String,
  remote: Schema.Struct({
    items: Schema.Array(Schema.Unknown),
    status: Status,
  }),
})

const FixtureMessage = UiSchema.TaggedEnum({
  SetValue: { value: Schema.Unknown },
  SetOpen: { open: Schema.Boolean },
  SetQuery: { query: Schema.String },
  Loaded: { items: Schema.Array(Schema.Unknown), status: Status },
})
type FixtureMessage = typeof FixtureMessage.Type

type Entry = ListData<any>[number]

// One variant's combobox, which logs each change, with async options from a
// fake server when the variant asks.
function fixture(variant: Variant, env: Env) {
  const remote = variant.async
    ? createAsyncOptions<unknown>(search(variant.async), { immediate: false })
    : undefined
  const onCreate = variant.create && createHandler(variant.create, env.log)
  const data = variant.mode === "data" || !!remote
  const {
    defaultValue: _defaultValue,
    filter: _filter,
    ...options
  } = variant.options ?? {}
  return Html.component({
    name: "Fixture",
    model: FixtureModel,
    message: FixtureMessage,
  }).make({
    init: () => ({
      value: defaultValueOf(variant) ?? (variant.options?.multiple ? [] : null),
      open: false,
      query: "",
      // Until it starts, the immediate load shows as loading.
      remote: { items: [], status: remote ? "loading" : "idle" },
    }),
    update: ($, message) =>
      FixtureMessage.match(message, {
        SetValue: ({ value }) => $.evolve({ value }),
        SetOpen: ({ open }) => $.evolve({ open }),
        SetQuery: ({ query }) => $.evolve({ query }),
        Loaded: ({ items, status }) => $.evolve({ remote: { items, status } }),
      }),
    subscriptions: () =>
      remote
        ? [
            Subscription.direct<null, FixtureMessage>(
              "remote",
              undefined,
              null,
              (_context, { emit }) => {
                const unsubscribe = remote.subscribe(() => {
                  const { items, status } = remote.getState()
                  emit(FixtureMessage.Loaded({ items, status }))
                })
                const { status, items } = remote.getState()
                if (status === "idle" && !items.length) {
                  remote.reload()
                }
                return () => {
                  unsubscribe()
                  remote.cancel()
                }
              }
            ),
          ]
        : [],
    view: (h, model) => {
      const list = (
        remote ? model.remote.items : listOf(variant)
      ) as ListData<any>
      const combobox = ComboboxWithChipsAndCreateAndSelectAll(h, {
        props: {
          ...options,
          ...(variant.list === "objects" && objectOptions),
          ...(variant.controlled === "value"
            ? { value: model.value }
            : { defaultValue: defaultValueOf(variant) }),
          ...(variant.controlled === "open" && { open: model.open }),
          ...(variant.controlled === "query" && { query: model.query }),
          filter: remote ? false : filterOf(variant),
          status: remote ? model.remote.status : undefined,
          onLoadMore:
            variant.async === "pages" ? () => remote?.loadMore() : undefined,
          emptyItems: variant.recent ? recentCountries : undefined,
          items: data ? list : undefined,
          controller: env.controller,
          container: env.container,
          onValueChange: (next: unknown, details: { reason: string }) =>
            env.log(`valueChange ${show(next)} (${details.reason})`),
          onOpenChange: (next: boolean, details: { reason: string }) =>
            env.log(`openChange ${next} (${details.reason})`),
          onQueryChange: (next: string, details: { reason: string }) => {
            remote?.setQuery(next)
            env.log(`queryChange ${JSON.stringify(next)} (${details.reason})`)
          },
          onOpenChangeComplete: (next: boolean) =>
            env.log(`openChangeComplete ${next}`),
          onHighlight: (next: unknown, details: { index: number }) =>
            env.log(`highlight ${show(next)} #${details.index}`),
        } as never,
        onEmit: (event: { _tag: string; args: ReadonlyArray<unknown> }) =>
          event._tag === "ValueChange" && variant.controlled === "value"
            ? FixtureMessage.SetValue({ value: event.args[0] })
            : event._tag === "OpenChange" && variant.controlled === "open"
              ? FixtureMessage.SetOpen({ open: event.args[0] as boolean })
              : event._tag === "QueryChange" && variant.controlled === "query"
                ? FixtureMessage.SetQuery({ query: event.args[0] as string })
                : undefined,
        view: (combobox) => {
          const keyOf = (value: unknown) => combobox.api.internal.keyOf(value)

          // Items, groups and separators for a list: the variant's own, or
          // what a data combobox shows.
          const items = (
            entries: ReadonlyArray<Entry>,
            group?: string
          ): unknown[] =>
            entries.map((entry, index) => {
              if (typeof entry === "string") {
                return null
              }
              if ("type" in entry && entry.type === "separator") {
                return combobox
                  .separator(h.div.key(`separator-${index}`))
                  .class(classes.separator)
              }
              if ("type" in entry && entry.type === "group") {
                const id = `group-${entry.label}`
                return combobox
                  .group(h.div.key(id), { id })
                  .children(
                    combobox
                      .groupLabel(h.div, { id, group: id })
                      .class(classes.groupLabel)
                      .children(entry.label),
                    ...(items(entry.items, id) as never[])
                  )
              }
              const item = entry as {
                value: unknown
                label: string
                keywords?: string[]
                disabled?: boolean
              }
              const key = keyOf(item.value)
              const indicator = {
                item: key,
                id: `${key}-indicator`,
                keepMounted: variant.indicatorKeepMounted,
              }
              const text = { id: key, text: item.label }
              // Keyed by label, since values may be objects.
              return combobox
                .item(h.div.key(item.label), {
                  value: item.value,
                  label: item.label,
                  keywords: item.keywords,
                  disabled: item.disabled,
                  ...(group && { group }),
                })
                .class(classes.item)
                .children(
                  combobox.present("item-indicator", indicator)
                    ? combobox
                        .itemIndicator(h.span, indicator)
                        .class(classes.indicator)
                        .children("✓")
                    : null,
                  combobox
                    .itemText(h.span, text)
                    .class(classes.itemText)
                    .children(
                      ...combobox
                        .stateOf("item-text", text)
                        .segments.map(({ text, match }, index) =>
                          match
                            ? h.mark.key(String(index)).children(text)
                            : text
                        )
                    )
                )
            })

          const createProps = { onCreate: onCreate || undefined }
          const create =
            onCreate && combobox.present("create", createProps)
              ? (() => {
                  const state = combobox.stateOf("create", createProps)
                  return combobox
                    .create(h.div, createProps)
                    .class(classes.create)
                    .children(
                      state.pending
                        ? `Creating “${state.query}”…`
                        : state.error
                          ? `${(state.error as Error).message} Try again.`
                          : `Create “${state.query}”`
                    )
                })()
              : null

          const selectAll = { id: undefined }
          const sheet = combobox.present("header")
          const input = combobox
            .input(h.input)
            .class(variant.chips ? classes.chipsInput : classes.input)
            .attr("placeholder", "Search countries…")
          const status = combobox.stateOf("status")
          const empty = combobox.stateOf("empty")

          const content = combobox.present("content", variant.content)
            ? combobox
                .content(h.div, variant.content)
                .class(classes.content(variant.animation, variant.arrow))
                .children(
                  sheet
                    ? combobox.header(h.div.key("header")).children(input)
                    : null,
                  variant.arrow
                    ? combobox.arrow(h.div).class(classes.arrow)
                    : null,
                  remote && combobox.present("status")
                    ? combobox
                        .status(h.div)
                        .class(classes.status)
                        .children(
                          status.loading
                            ? variant.async === "pages"
                              ? "Loading more…"
                              : "Loading…"
                            : status.status === "error"
                              ? "Couldn't load countries."
                              : `${status.count} results`
                        )
                    : null,
                  combobox.present("empty")
                    ? combobox
                        .empty(h.div)
                        .class(classes.empty)
                        .children(
                          empty.empty && !empty.loading
                            ? "No countries found."
                            : null
                        )
                    : null,
                  combobox
                    .list(h.div)
                    .class(variant.arrow ? classes.scrollingList : undefined)
                    .children(
                      ...(data
                        ? [
                            ...(items(
                              combobox.stateOf("list").items as ListData<any>
                            ) as never[]),
                            create,
                          ]
                        : [
                            variant.selectAll &&
                            combobox.present("select-all", selectAll)
                              ? combobox
                                  .selectAll(h.div, selectAll)
                                  .class(classes.selectAll)
                                  .children("Select all")
                              : null,
                            ...(items(list) as never[]),
                            create,
                          ])
                    )
                )
            : null

          const clear = { keepMounted: variant.clear === "keep-mounted" }
          return contents(h).children(
            combobox
              .label(h.label)
              .class(classes.label)
              .children(variant.title),
            variant.chips
              ? combobox
                  .chips(h.div)
                  .class(variant.overflow ? classes.chipsLine : classes.chips)
                  .children(
                    ...(
                      (combobox.stateOf("value").value ?? []) as string[]
                    ).map((item) => {
                      const props = { value: item }
                      const label = combobox.stateOf("chip", props).label
                      return combobox
                        .chip(h.div.key(item), props)
                        .class(classes.chip)
                        .children(
                          label,
                          combobox
                            .chipRemove(h.button, props)
                            .class(classes.chipRemove)
                            .attr("aria-label", `Remove ${label}`)
                            .children("×")
                        )
                    }),
                    variant.overflow
                      ? combobox
                          .chipsOverflow(h.span)
                          .class(classes.overflow)
                          .children(
                            `+${combobox.stateOf("chips-overflow").count} more`
                          )
                      : null,
                    sheet ? null : input
                  )
              : sheet
                ? null
                : input,
            variant.max
              ? h.span
                  .class("text-xs text-neutral-600")
                  .children(
                    combobox.stateOf("value", { maxLabels: variant.max }).label
                  )
              : null,
            variant.trigger
              ? combobox
                  .trigger(h.button)
                  .class(classes.trigger)
                  .attr("aria-label", "Show countries")
                  .children("▾")
              : null,
            variant.clear && combobox.present("clear", clear)
              ? combobox
                  .clear(h.button, clear)
                  .class(classes.clear)
                  .children("Clear")
              : null,
            content && combobox.present("viewport")
              ? combobox.viewport(h.div).children(content)
              : content,
            ...formInputs(h, combobox)
          )
        },
      })
      const button = (label: string, message: FixtureMessage) =>
        h.button
          .attr("type", "button")
          .class(classes.button)
          .on("click", () => message)
          .children(label)
      return contents(h).children(
        combobox,
        ...(variant.controlled === "value"
          ? [
              h.span
                .class("text-xs text-neutral-600")
                .children(`value: ${show(model.value)}`),
              button(
                "Set",
                FixtureMessage.SetValue({ value: sampleValue(variant) })
              ),
              button("Null", FixtureMessage.SetValue({ value: null })),
            ]
          : []),
        variant.controlled === "open"
          ? h.label
              .class("flex items-center gap-1.5 text-xs text-neutral-600")
              .children(
                h.input
                  .attr("type", "checkbox")
                  .checked(model.open)
                  .on("input", ({ checked }) =>
                    FixtureMessage.SetOpen({ open: checked })
                  ),
                "open"
              )
          : null,
        ...(variant.controlled === "query"
          ? [
              h.span
                .class("text-xs text-neutral-600")
                .children(`query: ${JSON.stringify(model.query)}`),
              button("Set “ca”", FixtureMessage.SetQuery({ query: "ca" })),
              button("Empty", FixtureMessage.SetQuery({ query: "" })),
            ]
          : [])
      )
    },
  })
}

function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(fixture(variant, env), slot)
  })
  // The shell names the frameworks it knows, and Effect isn't one of them yet.
  document.title = "Combobox kitchen sink · Effect"
}

export { fixture, mount }
