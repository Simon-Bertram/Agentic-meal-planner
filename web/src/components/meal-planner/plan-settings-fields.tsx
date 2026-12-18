import { DEFAULT_USER_INPUTS, INPUT_CAPS } from "../../lib/meal-planner/types";

/** Matches `userInputsSchema` in schemas.ts */
const MIN_DAILY_CALORIES = 500;
const MIN_BUDGET = 1;

const inputClass =
  "border-line focus:border-leaf focus:ring-leaf/20 block w-full rounded-md border bg-white/80 px-3 py-2 font-normal outline-none focus:ring-2";

interface NumberFieldProps {
  defaultValue: number;
  label: string;
  max?: number;
  min: number;
  name: string;
  step?: number;
}

const NumberField = ({
  label,
  name,
  defaultValue,
  min,
  max,
  step,
}: NumberFieldProps) => (
  <label class="text-ink block space-y-2 text-sm font-semibold">
    {label}
    <input
      class={inputClass}
      defaultValue={defaultValue}
      max={max}
      min={min}
      name={name}
      step={step}
      type="number"
    />
  </label>
);

interface PlanSettingsFieldsProps {
  disabled?: boolean;
}

export const PlanSettingsFields = ({
  disabled = false,
}: PlanSettingsFieldsProps) => (
  <fieldset class="grid gap-5 sm:grid-cols-2" disabled={disabled}>
    <legend class="sr-only">Plan settings</legend>

    <NumberField
      defaultValue={DEFAULT_USER_INPUTS.people}
      label="People"
      max={INPUT_CAPS.maxPeople}
      min={1}
      name="people"
    />

    <NumberField
      defaultValue={DEFAULT_USER_INPUTS.days}
      label="Days"
      max={INPUT_CAPS.maxDays}
      min={1}
      name="days"
    />

    <NumberField
      defaultValue={DEFAULT_USER_INPUTS.dailyCalories}
      label="Daily calories"
      min={MIN_DAILY_CALORIES}
      name="dailyCalories"
      step={50}
    />

    <NumberField
      defaultValue={DEFAULT_USER_INPUTS.budget}
      label={`Budget (${DEFAULT_USER_INPUTS.currency})`}
      min={MIN_BUDGET}
      name="budget"
      step={1}
    />
  </fieldset>
);
