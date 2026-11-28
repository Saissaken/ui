import { Subscription, UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createAsyncOptions } from "@ui-sdk/effect/async-options"
import { Autocomplete, type ListData } from "@ui-sdk/effect/autocomplete"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { anchorOf, filterOf, listOf, search, type Variant } from "./variants"

const Status = Schema.Literals(["idle", "loading", "error"])

const VariantModel = Schema.Struct({
  value: Schema.String,
  open: Schema.Boolean,
  remote: Schema.Struct({
    items: Schema.Array(Schema.Unknown),
    status: Status,
  }),
})

const VariantMessage = UiSchema.TaggedEnum({
  SetValue: { value: Schema.String },
  SetOpen: { open: Schema.Boolean },
  Loaded: { items: Schema.Array(Schema.Unknown), status: Status },
})
type VariantMessage = typeof VariantMessage.Type

type Parts = Parameters<
  NonNullable<Parameters<typeof Autocomplete>[1]["view"]>
>[0]
type H = Html.H<VariantMessage>

// Item, group and separator parts for a list: the variant's own, or what a
// data autocomplete shows.
function items(
  h: H,
  ac: Parts,
  list: ListData<string>,
  group?: string
): View.Children<VariantMessage> {
  return list.map((entry, index) => {
    if (typeof entry === "string") {
      return null
    }
    if ("type" in entry && entry.type === "separator") {
      return ac
        .separator(h.div.key(`separator-${index}`))
        .class(classes.separator)
    }
    if ("type" in entry && entry.type === "group") {
      const id = `group-${entry.label}`
      return ac
        .group(h.div.key(id), { id })
        .children(
          ac
            .groupLabel(h.div, { id, group: id })
            .class(classes.groupLabel)
            .children(entry.label),
          ...items(h, ac, entry.items as ListData<string>, id)
        )
    }
    const item = entry as {
      value: string
      label: string
      keywords?: string[]
      disabled?: boolean
    }
    return ac
      .item(h.div.key(item.value), {
        value: item.value,
        label: item.label,
        keywords: item.keywords,
        disabled: item.disabled,
        ...(group && { group }),
      })
      .class(classes.item)
      .children(item.label)
  })
}

// One variant's autocomplete, which logs each change, with async suggestions
// from a fake server when the variant asks.
function variantAutocomplete(variant: Variant, env: Env) {
  const remote = variant.async
    ? createAsyncOptions<unknown>(search(variant.async), { immediate: false })
    : undefined
  const data = variant.mode === "data" || !!remote
  const { defaultValue, filter: _filter, ...options } = variant.options ?? {}
  const contentProps = { ...variant.content, anchor: anchorOf(variant) }

  return Html.component({
    name: "VariantAutocomplete",
    model: VariantModel,
    message: VariantMessage,
  }).make({
    init: () => ({
      value: defaultValue ?? "",
      open: false,
      // Until it starts, the immediate load shows as loading.
      remote: { items: [], status: remote ? "loading" : "idle" },
    }),
    update: ($, message) =>
      VariantMessage.match(message, {
        SetValue: ({ value }) => $.evolve({ value }),
        SetOpen: ({ open }) => $.evolve({ open }),
        Loaded: ({ items, status }) => $.evolve({ remote: { items, status } }),
      }),
    subscriptions: () =>
      remote
        ? [
            Subscription.direct<null, VariantMessage>(
              "remote",
              undefined,
              null,
              (_context, { emit }) => {
                const unsubscribe = remote.subscribe(() => {
                  const { items, status } = remote.getState()
                  emit(VariantMessage.Loaded({ items, status }))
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
      ) as ListData<string>
      const control = Autocomplete(h, {
        props: {
          ...options,
          ...(variant.controlled === "value"
            ? { value: model.value }
            : { defaultValue }),
          ...(variant.controlled === "open" && { open: model.open }),
          filter: remote ? false : filterOf(variant),
          status: remote ? model.remote.status : undefined,
          items: data ? list : undefined,
          controller: env.controller,
          container: env.container,
          onValueChange: (next: string, details: { reason: string }) => {
            remote?.setQuery(next)
            env.log(`valueChange ${JSON.stringify(next)} (${details.reason})`)
          },
          onOpenChange: (next: boolean, details: { reason: string }) =>
            env.log(`openChange ${next} (${details.reason})`),
          onOpenChangeComplete: (next: boolean) =>
            env.log(`openChangeComplete ${next}`),
          onHighlight: (next: unknown, details: { index: number }) =>
            env.log(`highlight ${JSON.stringify(next)} #${details.index}`),
          onSubmit: (next: string) =>
            env.log(`onSubmit ${JSON.stringify(next)}`),
        } as never,
        onEmit: (event: { _tag: string; args: ReadonlyArray<unknown> }) =>
          event._tag === "ValueChange" && variant.controlled === "value"
            ? VariantMessage.SetValue({ value: event.args[0] as string })
            : event._tag === "OpenChange" && variant.controlled === "open"
              ? VariantMessage.SetOpen({ open: event.args[0] as boolean })
              : undefined,
        view: (ac) => {
          const sheet = ac.present("header")
          const input = ac
            .input(h.input)
            .class(classes.input)
            .attr("placeholder", "Search fruits…")
          const status = ac.stateOf("status")
          const empty = ac.stateOf("empty")
          const clear = { keepMounted: variant.clear === "keep-mounted" }
          const content = ac.present("content", contentProps)
            ? ac
                .content(h.div, contentProps)
                .class(classes.content(variant.animation, variant.arrow))
                .children(
                  sheet ? ac.header(h.div.key("header")).children(input) : null,
                  variant.arrow ? ac.arrow(h.div).class(classes.arrow) : null,
                  remote
                    ? ac
                        .status(h.div)
                        .class(classes.status)
                        .children(
                          status.loading
                            ? "Loading…"
                            : status.status === "error"
                              ? "Couldn't load fruits."
                              : `${status.count} results`
                        )
                    : null,
                  ac
                    .empty(h.div)
                    .class(classes.empty)
                    .children(
                      empty.empty && !empty.loading ? "No fruits found." : null
                    ),
                  ac
                    .list(h.div)
                    .class(variant.arrow ? classes.scrollingList : undefined)
                    .children(
                      ...items(
                        h,
                        ac,
                        data
                          ? (ac.stateOf("list").items as ListData<string>)
                          : list
                      )
                    )
                )
            : null
          return contents(h).children(
            ac.label(h.label).class(classes.label).children(variant.title),
            sheet ? null : input,
            variant.trigger
              ? ac
                  .trigger(h.button)
                  .class(classes.trigger)
                  .attr("aria-label", "Show fruits")
                  .children("▾")
              : null,
            variant.clear && ac.present("clear", clear)
              ? ac
                  .clear(h.button, clear)
                  .class(classes.clear)
                  .attr("aria-label", "Clear")
                  .children("Clear")
              : null,
            content && ac.present("viewport")
              ? ac.viewport(h.div).children(content)
              : content
          )
        },
      })
      const button = (label: string, message: VariantMessage) =>
        h.button
          .attr("type", "button")
          .class(classes.button)
          .on("click", () => message)
          .children(label)
      return contents(h).children(
        control,
        ...(variant.controlled === "value"
          ? [
              h.span
                .class("text-xs text-neutral-600")
                .children(`value: ${JSON.stringify(model.value)}`),
              button(
                "Set “Mango”",
                VariantMessage.SetValue({ value: "Mango" })
              ),
              button("Empty", VariantMessage.SetValue({ value: "" })),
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
    void mountEffect(variantAutocomplete(variant, env), slot)
  })
  document.title = "Autocomplete kitchen sink · Effect"
}

export { mount }
