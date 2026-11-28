import { Component, Mount } from "@effect/ui"
import { field, fieldGroup, fieldSet } from "@ui-sdk/core/field"
import {
  checkFieldOutside,
  fieldOutsideAttrs,
  type FieldOutsideSlot,
} from "@ui-sdk/core/renderer"
import { Effect, Schema } from "effect"
import { createParts } from "./create-parts"

/**
 * Ties a form control to its label, description and error messages.
 * Its `view` gets the parts: `root`, `label`, `description`, `error` and `control`.
 * @stable
 */
const Field = createParts(
  field,
  {
    root: "div",
    label: "label",
    description: "p",
    error: "div",
    control: "input",
  },
  // A control submits under the field's name unless it has its own, and on
  // another part's element, like a select's trigger, stays that part for styling.
  {
    yieldTo: { control: ["data-slot"] },
    native: {
      control: (_props, options) => ({
        name: options.name as string | undefined,
      }),
    },
  }
)

/**
 * Lays fields out. It has no role: a FieldSet is what names and disables a group.
 * Its `view` gets the parts: `group`.
 * @stable
 */
const FieldGroup = createParts(
  fieldGroup,
  {
    group: "div",
  },
  { name: "FieldGroup" }
)

/**
 * A group of fields under a legend. On a native <fieldset>, `disabled` disables
 * every control inside it.
 * Its `view` gets the parts: `set`, `legend` and `description`.
 * @stable
 */
const FieldSet = createParts(
  fieldSet,
  {
    set: "div",
    legend: "legend",
    description: "p",
  },
  {
    name: "FieldSet",
    // On a <fieldset>, which disables every control inside it.
    native: {
      set: (_props, options) => ({
        disabled: options.disabled ? "" : undefined,
      }),
    },
  }
)

// Checks a part outside a field once it's in the page: in development, a label
// that labels nothing or a control nothing names warns.
const CheckFieldOutside = Mount.make(
  "UiSdk.CheckFieldOutside",
  {
    args: {
      slot: Schema.Literals(["label", "description", "error", "control"]),
    },
  },
  (node: Element, { slot }) =>
    Effect.sync(() => checkFieldOutside(node, slot)).pipe(
      Effect.as(Component.noop)
    )
)

type OutsideElement = {
  attrs(attributes: Readonly<Record<string, string>>): OutsideElement
  onMount(mount: ReturnType<typeof CheckFieldOutside>): OutsideElement
}

/**
 * A field part outside any Field: a plain element with only its slot and no
 * field wiring, so a label labels the control it wraps the native way, like a
 * choice card's label around a whole Field. In development, a label that
 * labels nothing, or a control nothing names, warns.
 *
 * @example
 * ```ts
 * fieldOutside(h.label, "label").children(
 *   Field(h, { props: { name: "plan" }, view: (f) => ... })
 * )
 * ```
 * @stable
 */
function fieldOutside<E>(element: E, slot: FieldOutsideSlot) {
  return (element as OutsideElement & E)
    .attrs(fieldOutsideAttrs(slot))
    .onMount(CheckFieldOutside({ slot })) as E
}

export type {
  FieldApi,
  FieldDescriptionState,
  FieldErrorProps,
  FieldErrorState,
  FieldGroupPrimitive,
  FieldOptions,
  FieldPrimitive,
  FieldSetOptions,
  FieldSetPrimitive,
  FieldSetState,
  FieldState,
  ValidityKey,
} from "@ui-sdk/core/field"

export { Field, FieldGroup, FieldSet, fieldOutside }
