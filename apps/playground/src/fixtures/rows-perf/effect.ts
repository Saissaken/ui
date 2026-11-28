import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Schema } from "effect"
import {
  countRender,
  mountWhenAsked,
  perfItems,
  perfOptions,
  perfSize,
} from "tests/fixtures/perf.ts"
import { mountEffect } from "../../effect/mount"

type Msg = never

const actions = ["Rename", "Duplicate", "Delete"]

// Rows like a table's, each with a closed menu, select and tooltip, for the
// counts specs. Every part counts its renders by kind, so specs can tell what
// mounting a row renders. Each component's view builds all its parts, so each
// part counts every time its component's view runs.
function fixture() {
  const rows = perfItems(perfSize(200))
  const options = perfItems(perfOptions())

  const row = (h: Html.H<Msg>, label: string) => [
    Menu(h, {
      key: `menu-${label}`,
      view: (menu) =>
        contents(h).children(
          (countRender("trigger"), menu.trigger(h.button)).children(
            `Menu ${label}`
          ),
          menu.present("content")
            ? menu
                .content(h.div)
                .class("popup")
                .children(
                  ...actions.map((action) => {
                    countRender("menuItem")
                    return menu
                      .item(h.div.key(action), { value: action })
                      .class("item")
                      .children(action)
                  })
                )
            : null
        ),
    }),
    Select(h, {
      key: `select-${label}`,
      props: { defaultValue: options[0].value },
      view: (select) => {
        const value = select.stateOf("value")
        const content = select.present("content")
          ? select
              .content(h.div)
              .class("popup list-popup")
              .children(
                ...options.map((option) => {
                  countRender("option")
                  return select
                    .item(h.div.key(option.value), {
                      value: option.value,
                      label: option.label,
                    })
                    .class("item")
                    .children(option.label)
                })
              )
          : null
        countRender("trigger")
        countRender("value")
        return contents(h).children(
          select
            .trigger(h.button)
            .attr("aria-label", `Select ${label}`)
            .class("trigger")
            .children(
              select
                .value(h.span)
                .children(
                  value.placeholder
                    ? (select.state.placeholder ?? null)
                    : value.label
                )
            ),
          content && select.present("viewport")
            ? select.viewport(h.div).children(content)
            : content
        )
      },
    }),
    Tooltip(h, {
      key: `tooltip-${label}`,
      view: (tooltip) => {
        countRender("trigger")
        const shown = tooltip.present("content")
        if (shown) {
          countRender("tooltip")
        }
        return contents(h).children(
          tooltip.trigger(h.button).children(`Tip ${label}`),
          shown
            ? tooltip.content(h.div).class("tooltip").children(`Hint ${label}`)
            : null
        )
      },
    }),
  ]

  return Html.component({
    name: "Fixture",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      h.div
        .class("fixture")
        .style({ flexDirection: "column", alignItems: "start" })
        .children(
          h.button("Before"),
          ...rows.map((item) =>
            h.div
              .key(item.value)
              .class("row")
              .style({ display: "flex", gap: "8px" })
              .children(...row(h, item.label.slice(5)))
          ),
          h.button("After")
        ),
  })
}

function mount(root: HTMLElement) {
  let mounted: Promise<void> | undefined
  mountWhenAsked(root, (target) => {
    mounted = mountEffect(fixture(), target)
  })
  return mounted
}

export { fixture, mount }
