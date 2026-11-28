import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import {
  createResizableController,
  Resizable,
  type ResizableController,
} from "@ui-sdk/effect/resizable"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import { classes as c } from "./classes"
import { describe, isHandleDisabled, renderShell, type Log } from "./shell"
import { presets, type GroupSpec, type Variant } from "./variants"

const CardModel = Schema.Struct({
  layout: Schema.Array(Schema.Number),
  extra: Schema.Boolean,
})

const CardMessage = UiSchema.TaggedEnum({
  SetLayout: { layout: Schema.Array(Schema.Number) },
  ToggledExtra: {},
})

type Msg = typeof CardMessage.Type
type H = Html.H<Msg>

// A group and the groups nested in its panels. Panels without an id of their
// own, and every handle, take one made for them, as the other adapters make
// one for each part, since parts without one would share it.
function group(
  h: H,
  spec: GroupSpec,
  log: Log,
  options: {
    nested?: boolean
    controller?: ResizableController
    layout?: readonly number[]
  } = {}
): View.Node<Msg> {
  const { nested = false, controller, layout } = options
  const scope = nested ? "nested" : "group"
  return Resizable(h, {
    props: {
      ...spec.options,
      controller,
      ...(layout && { layout: [...layout] }),
      onLayoutChange: (next: number[], details: { reason: string }) =>
        log.change(`${describe(next)} (${details.reason})`),
      onLayoutCommit: (next: number[], details: { reason: string }) =>
        log.commit(`${describe(next)} (${details.reason})`),
    },
    // A controlled group's layout follows its changes.
    onEmit: (event) =>
      layout && event._tag === "LayoutChange"
        ? CardMessage.SetLayout({ layout: event.args[0] })
        : undefined,
    view: (resizable) =>
      resizable
        .root(h.div)
        .class(nested ? c.nested : c.group)
        .children(
          ...spec.panels.flatMap(
            ({ label, nested: inner, id, ...sizes }, index) => [
              index > 0
                ? resizable
                    .handle(h.div.key(`handle-${label}`), {
                      id: h.id(`${scope}-handle`, label),
                      disabled: isHandleDisabled(spec, index - 1),
                    })
                    .class(c.handle)
                    .attr(
                      "aria-label",
                      `Resize ${spec.panels[index - 1].label}`
                    )
                : null,
              resizable
                .panel(h.div.key(label), {
                  id: id ?? h.id(`${scope}-panel`, label),
                  ...sizes,
                })
                .class(c.panel)
                .children(
                  inner ? group(h, inner, log, { nested: true }) : label
                ),
            ]
          )
        ),
  })
}

// One card's group and its buttons. Each card mounts its own root, as the
// other frameworks' do, so the variant and its log are closed over.
function fixture(variant: Variant, log: Log) {
  const controller = createResizableController()
  return Html.component({
    name: "Card",
    model: CardModel,
    message: CardMessage,
  }).make({
    init: () => ({ layout: presets[0], extra: false }),
    update: ($, message) =>
      CardMessage.match(message, {
        SetLayout: ({ layout }) => $.evolve({ layout }),
        ToggledExtra: () => $.evolve({ extra: !$.model.extra }),
      }),
    view: (h, model) => {
      const spec = model.extra
        ? {
            ...variant.group,
            panels: [...variant.group.panels, { label: "Extra", id: "extra" }],
          }
        : variant.group
      let body: View.Input<Msg, unknown> = group(h, spec, log, {
        controller: variant.controller ? controller : undefined,
        layout: variant.controlled ? model.layout : undefined,
      })
      if (variant.place === "rtl") {
        body = h.div.attr("dir", "rtl").children(body)
      }
      if (variant.place === "transformed") {
        body = h.div.class(c.transformed).children(body)
      }
      if (variant.place === "scroll") {
        body = h.div.class(c.scroll).children(body)
      }
      const button = (label: string, run: () => Msg | undefined) =>
        h.button
          .key(label)
          .attr("type", "button")
          .class(c.button)
          .on("click", run)
          .children(label)
      return contents(h).children(
        body,
        h.div.class(c.row).children(
          ...(variant.controlled
            ? presets.map((preset) =>
                button(`Set ${describe(preset)}`, () =>
                  CardMessage.SetLayout({ layout: preset })
                )
              )
            : []),
          ...(variant.controller
            ? [
                button("Collapse", () => {
                  controller.collapse("sidebar")
                  return undefined
                }),
                button("Expand", () => {
                  controller.expand("sidebar")
                  return undefined
                }),
                button("160px", () => {
                  controller.resize("sidebar", "160px")
                  return undefined
                }),
              ]
            : []),
          variant.conditional
            ? button(model.extra ? "Remove panel" : "Add panel", () =>
                CardMessage.ToggledExtra()
              )
            : null
        )
      )
    },
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  renderShell(root, "effect" as never, (slot, variant, log) => {
    void mountEffect(fixture(variant, log), slot)
  })
  document.title = "Resizable kitchen sink · Effect"
}

export { fixture, mount }
