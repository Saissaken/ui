import { field, fieldGroup, fieldSet } from "@ui-sdk/core/field"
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
  // A control submits under the field's name unless it has its own.
  {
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

export { Field, FieldGroup, FieldSet }
