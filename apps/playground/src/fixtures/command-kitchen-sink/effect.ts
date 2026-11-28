import { Subscription, UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import type { CommandData, CommandDataItem } from "@ui-sdk/core/command"
import { createAsyncOptions } from "@ui-sdk/effect/async-options"
import { Command } from "@ui-sdk/effect/command"
import { Dialog } from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import {
  filterOf,
  listOf,
  pagesOf,
  runner,
  search,
  type Variant,
} from "./variants"

type Message = typeof FixtureMessage.Type
type H = Html.H<Message>
type Parts = Parameters<NonNullable<Parameters<typeof Command>[1]["view"]>>[0]

const FixtureModel = Schema.Struct({
  value: Schema.NullOr(Schema.String),
  query: Schema.String,
  pages: Schema.Array(Schema.String),
  open: Schema.Boolean,
  // Counts the async results' changes, which the view reads from their helper.
  loads: Schema.Number,
})

const FixtureMessage = UiSchema.TaggedEnum({
  SetValue: { value: Schema.NullOr(Schema.String) },
  SetQuery: { query: Schema.String },
  SetPages: { pages: Schema.Array(Schema.String) },
  SetOpen: { open: Schema.Boolean },
  Loaded: {},
})

// Composed commands: item, group and separator parts for a list. A command
// with `items` opens its page.
function items(
  h: H,
  command: Parts,
  list: CommandData,
  inPage: string | null | undefined,
  onSelect: ((value: string) => void | Promise<unknown>) | undefined,
  group?: string
): View.Children<Message> {
  return list.map((entry, index) => {
    if (typeof entry === "string") {
      const props = { id: entry, value: entry, group, inPage }
      return command.present("item", props)
        ? command
            .item(h.div.key(entry), props)
            .class(classes.item)
            .children(entry)
        : null
    }
    if ("type" in entry && entry.type === "separator") {
      const id = `separator-${group ?? inPage ?? ""}-${index}`
      return command.separator(h.div.key(id), { id }).class(classes.separator)
    }
    if ("type" in entry && entry.type === "group") {
      const id = `group-${entry.label}`
      return command.group(h.div.key(id), { id }).children(
        command
          .groupLabel(h.div, { id, group: id })
          .class(classes.groupLabel)
          .children(entry.label ?? ""),
        ...items(h, command, entry.items, inPage, onSelect, id)
      )
    }
    const item = entry as CommandDataItem
    const props = {
      id: item.value,
      value: item.value,
      label: item.label,
      keywords: item.keywords,
      disabled: item.disabled,
      shortcut: item.shortcut,
      page: item.items ? item.value : undefined,
      onSelect: onSelect && (() => onSelect(item.value)),
      group,
      inPage,
    }
    if (!command.present("item", props)) {
      return null
    }
    const state = command.stateOf("item", props)
    return command
      .item(h.div.key(item.value), props)
      .class(classes.item)
      .children(
        item.label ?? item.value,
        state.pending
          ? h.span.class(classes.pending).children("Running…")
          : state.error
            ? h.span
                .class(classes.error)
                .children((state.error as Error).message)
            : item.shortcut
              ? command
                  .shortcut(h.span, { id: item.value, shortcut: item.shortcut })
                  .class(classes.shortcut)
                  .children(
                    command.stateOf("shortcut", {
                      id: item.value,
                      shortcut: item.shortcut,
                    }).text
                  )
              : null
      )
  })
}

// The data's commands, as the adapters' own data rendering shows them.
function dataItems(
  h: H,
  command: Parts,
  list: CommandData,
  group?: string
): View.Children<Message> {
  return list.map((entry, index) => {
    if (typeof entry === "string") {
      const props = { id: entry, value: entry, group, data: true }
      return command.present("item", props)
        ? command.item(h.div.key(entry), props).children(entry)
        : null
    }
    if ("type" in entry && entry.type === "separator") {
      const id = `separator-${group ?? ""}-${index}`
      return command.separator(h.div.key(id), { id })
    }
    if ("type" in entry && entry.type === "group") {
      const id = `group-${entry.label ?? index}`
      return command
        .group(h.div.key(id), { id })
        .children(
          entry.label
            ? command.groupLabel(h.div, { id, group: id }).children(entry.label)
            : null,
          ...dataItems(h, command, entry.items, id)
        )
    }
    const item = entry as CommandDataItem
    const props = {
      id: item.value,
      value: item.value,
      label: item.label,
      keywords: item.keywords,
      disabled: item.disabled,
      shortcut: item.shortcut,
      group,
      data: true,
    }
    return command.present("item", props)
      ? command
          .item(h.div.key(item.value), props)
          .children(item.label ?? item.value)
      : null
  })
}

// One component per card, made with the card's variant and environment.
function fixture(variant: Variant, env: Env) {
  const {
    defaultValue,
    defaultQuery,
    defaultPages,
    filter: _filter,
    status,
    ...options
  } = variant.options ?? {}
  const onAction = runner(variant.action, env.log, "onAction")
  const onSelect = variant.select && runner(variant.select, env.log, "onSelect")
  // Async results come from a fake server, through a helper of their own.
  const remote = variant.async
    ? createAsyncOptions<CommandDataItem>(search(variant.async), {
        immediate: false,
      })
    : undefined

  const view = (h: H, model: typeof FixtureModel.Type) => {
    const loaded = remote?.getState()
    const data = variant.mode === "data" || !!remote
    const list: CommandData = loaded
      ? (loaded.items as CommandData)
      : listOf(variant)
    const nested = data ? [] : pagesOf(list)
    // Until it starts, an immediate load shows as loading.
    const remoteStatus = loaded
      ? loaded.status === "idle" && !loaded.items.length
        ? "loading"
        : loaded.status
      : undefined
    const commandStatus = (remoteStatus ?? status) as
      "loading" | "error" | undefined
    return [
      Command(h, {
        props: {
          ...options,
          ...(variant.controlled === "value"
            ? { value: model.value }
            : { defaultValue }),
          ...(variant.controlled === "query"
            ? { query: model.query }
            : { defaultQuery }),
          ...(variant.controlled === "pages"
            ? { pages: [...model.pages] }
            : { defaultPages }),
          filter: remote ? false : filterOf(variant),
          status: commandStatus,
          items: data ? list : undefined,
          controller: env.controller,
          onValueChange: (next, details) =>
            env.log(
              `valueChange ${JSON.stringify(next)} #${details.index} (${details.reason})`
            ),
          onQueryChange: (next, details) => {
            remote?.setQuery(next)
            env.log(`queryChange ${JSON.stringify(next)} (${details.reason})`)
          },
          onPagesChange: (next, details) =>
            env.log(`pagesChange ${JSON.stringify(next)} (${details.reason})`),
          onAction: (next) => onAction(next),
        },
        onEmit: (event) => {
          switch (event._tag) {
            case "ValueChange":
              return variant.controlled === "value"
                ? FixtureMessage.SetValue({ value: event.args[0] })
                : undefined
            case "QueryChange":
              return variant.controlled === "query"
                ? FixtureMessage.SetQuery({ query: event.args[0] })
                : undefined
            case "PagesChange":
              return FixtureMessage.SetPages({ pages: event.args[0] })
            // Running a command in the palette closes it.
            case "Action":
              return variant.dialog
                ? FixtureMessage.SetOpen({ open: false })
                : undefined
            default:
              return undefined
          }
        },
        view: (command) => {
          const statusState = command.stateOf("status")
          const emptyState = command.stateOf("empty")
          return command
            .root(h.div)
            .class(variant.dialog ? classes.dialogRoot : classes.root)
            .children(
              model.pages.length > 0
                ? h.div
                    .class(classes.breadcrumb)
                    .children(`Home / ${model.pages.join(" / ")}`)
                : null,
              command.input(h.input).class(classes.input).attrs({
                "aria-label": variant.title,
                placeholder: "Type a command…",
              }),
              remote || status
                ? command
                    .status(h.div)
                    .class(classes.status)
                    .children(
                      statusState.loading
                        ? "Loading…"
                        : statusState.status === "error"
                          ? "Couldn't load commands."
                          : remote
                            ? `${statusState.count} results`
                            : ""
                    )
                : null,
              command
                .empty(h.div)
                .class(classes.empty)
                .children(
                  emptyState.empty && !emptyState.loading
                    ? "No results found."
                    : null
                ),
              command
                .list(h.div)
                .class(classes.list)
                .children(
                  ...(data
                    ? dataItems(h, command, command.stateOf("list").items)
                    : nested.length
                      ? [
                          ...(command.present("page", {})
                            ? items(h, command, list, null, onSelect)
                            : []),
                          ...nested.flatMap((page) =>
                            command.present("page", { value: page.value })
                              ? items(
                                  h,
                                  command,
                                  page.items,
                                  page.value,
                                  onSelect
                                )
                              : []
                          ),
                        ]
                      : items(h, command, list, undefined, onSelect))
                )
            )
        },
      }),
      ...controls(h, model),
    ]
  }

  // The buttons that set a controlled value, query or pages.
  const controls = (
    h: H,
    model: typeof FixtureModel.Type
  ): View.Children<Message> => {
    const button = (label: string, message: Message) =>
      h.button
        .key(label)
        .attr("type", "button")
        .class(classes.button)
        .on("click", () => message)
        .children(label)
    const shown = (text: string) =>
      h.span.class("text-xs text-neutral-600").children(text)
    switch (variant.controlled) {
      case "value":
        return [
          shown(`value: ${JSON.stringify(model.value)}`),
          button(
            "Set “billing”",
            FixtureMessage.SetValue({ value: "billing" })
          ),
          button("Null", FixtureMessage.SetValue({ value: null })),
        ]
      case "query":
        return [
          shown(`query: ${JSON.stringify(model.query)}`),
          button("Set “cal”", FixtureMessage.SetQuery({ query: "cal" })),
          button("Empty", FixtureMessage.SetQuery({ query: "" })),
        ]
      case "pages":
        return [
          shown(`pages: ${JSON.stringify(model.pages)}`),
          button("Theme", FixtureMessage.SetPages({ pages: ["theme"] })),
          button(
            "Accent",
            FixtureMessage.SetPages({ pages: ["theme", "accent"] })
          ),
          button("Home", FixtureMessage.SetPages({ pages: [] })),
        ]
      default:
        return []
    }
  }

  // A command palette: the list in a dialog that ⌘K or Ctrl+K opens.
  const palette = (h: H, model: typeof FixtureModel.Type) =>
    Dialog(h, {
      props: {
        open: model.open,
        onOpenChange: (next, details) =>
          env.log(`dialog openChange ${next} (${details.reason})`),
      },
      onEmit: (event) =>
        event._tag === "OpenChange"
          ? FixtureMessage.SetOpen({ open: event.args[0] })
          : undefined,
      view: (dialog) => {
        const trigger = { shortcut: "mod+k" }
        const content = dialog
          .content(h.div)
          .class(classes.dialogContent)
          .children(
            dialog.title(h.h2).class("sr-only").children("Command palette"),
            ...view(h, model)
          )
        return contents(h).children(
          dialog
            .trigger(h.button, trigger)
            .class(classes.trigger)
            .children(
              "Open command palette ",
              dialog
                .shortcut(h.kbd, trigger)
                .class(classes.shortcut)
                .children(dialog.stateOf("shortcut", trigger).text)
            ),
          dialog.present("backdrop")
            ? dialog.backdrop(h.div).class(classes.dialogBackdrop)
            : null,
          dialog.present("content")
            ? dialog.present("viewport")
              ? dialog.viewport(h.div).children(content)
              : content
            : null
        )
      },
    })

  return Html.component({
    name: "VariantCommand",
    model: FixtureModel,
    message: FixtureMessage,
  }).make({
    init: () => ({
      value: defaultValue ?? null,
      query: defaultQuery ?? "",
      pages: defaultPages ?? [],
      open: false,
      loads: 0,
    }),
    update: ($, message) =>
      FixtureMessage.match(message, {
        SetValue: ({ value }) => $.evolve({ value }),
        SetQuery: ({ query }) => $.evolve({ query }),
        SetPages: ({ pages }) => $.evolve({ pages }),
        SetOpen: ({ open }) => $.evolve({ open }),
        Loaded: () => $.evolve({ loads: $.model.loads + 1 }),
      }),
    subscriptions: () =>
      remote
        ? [
            Subscription.direct<null, Message>(
              "remote",
              undefined,
              null,
              (_context, { emit }) => {
                const unsubscribe = remote.subscribe(() =>
                  emit(FixtureMessage.Loaded())
                )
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
    view: (h, model) =>
      variant.dialog
        ? palette(h, model)
        : contents(h).children(...view(h, model)),
  })
}

function mount(root: HTMLElement) {
  // The shell names React, Vue and web components only, so its framework
  // links leave Effect out, and the title is set after it.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(fixture(variant, env), slot)
  })
  document.title = "Command kitchen sink · Effect"
}

export { fixture, mount }
