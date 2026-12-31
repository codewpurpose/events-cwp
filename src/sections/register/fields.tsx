import type { InputHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/*
 * Small form parts for the registration page. Each field links its hint and error to the input
 * with aria-describedby, and errors use text, not just colour.
 */

function describedBy(id: string, hint?: string, error?: string): string | undefined {
  const ids = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean)
  return ids.length ? ids.join(' ') : undefined
}

function Hint({ id, text }: { readonly id: string; readonly text?: string }) {
  if (!text) return null
  return (
    <p id={`${id}-hint`} className="mt-1.5 text-[0.88rem] text-quiet">
      {text}
    </p>
  )
}

export function FieldError({ id, text }: { readonly id: string; readonly text?: string }) {
  if (!text) return null
  return (
    <p id={`${id}-error`} className="mt-1.5 text-[0.88rem] font-semibold text-brick">
      {text}
    </p>
  )
}

function Optional() {
  return <span className="ml-1.5 font-normal text-quiet">(optional)</span>
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  readonly id: string
  readonly label: string
  readonly value: string
  readonly onValue: (value: string) => void
  readonly hint?: string
  readonly error?: string
  readonly optional?: boolean
  readonly multiline?: boolean
}

export function TextField({ id, label, value, onValue, hint, error, optional, multiline, className, ...input }: TextFieldProps) {
  const shared = {
    id,
    name: id,
    value,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy(id, hint, error),
    className: 'cb-input mt-2',
  } as const
  return (
    <div className={className}>
      <label htmlFor={id} className="cb-caps block text-[0.98rem]">
        {label}
        {optional && <Optional />}
      </label>
      {multiline ? (
        <textarea {...shared} rows={3} maxLength={input.maxLength} placeholder={input.placeholder} onChange={(event) => onValue(event.target.value)} />
      ) : (
        <input {...shared} {...input} required={!optional} onChange={(event) => onValue(event.target.value)} />
      )}
      <Hint id={id} text={hint} />
      <FieldError id={id} text={error} />
    </div>
  )
}

interface Choice {
  readonly value: string
  readonly label: string
  readonly hint?: string
}

interface ChoiceGroupProps {
  readonly name: string
  readonly legend: string
  readonly choices: readonly Choice[]
  /** One value for radios, many for checkboxes. */
  readonly selected: string | readonly string[]
  readonly onSelect: (value: string) => void
  readonly hint?: string
  readonly error?: string
  readonly optional?: boolean
  readonly columns?: string
}

/** Radio or checkbox cards in a fieldset. Picks checkboxes when `selected` is a list. */
export function ChoiceGroup({ name, legend, choices, selected, onSelect, hint, error, optional, columns = 'sm:grid-cols-2' }: ChoiceGroupProps) {
  const isMulti = Array.isArray(selected)
  return (
    <fieldset aria-describedby={describedBy(name, hint, error)} aria-invalid={error ? true : undefined}>
      <legend className="cb-caps text-[0.98rem]">
        {legend}
        {optional && <Optional />}
      </legend>
      <Hint id={name} text={hint} />
      <div className={cn('mt-2 grid gap-2', columns)}>
        {choices.map((choice) => {
          const checked = isMulti ? selected.includes(choice.value) : selected === choice.value
          return (
            <label key={choice.value} className="cb-choice">
              <input
                type={isMulti ? 'checkbox' : 'radio'}
                name={name}
                value={choice.value}
                checked={checked}
                onChange={() => onSelect(choice.value)}
                className="sr-only"
              />
              <span className="cb-caps text-[0.98rem]">{choice.label}</span>
              {choice.hint && <span className="text-[0.85rem] text-quiet">{choice.hint}</span>}
            </label>
          )
        })}
      </div>
      <FieldError id={name} text={error} />
    </fieldset>
  )
}

interface CheckFieldProps {
  readonly id: string
  readonly checked: boolean
  readonly onCheck: (checked: boolean) => void
  readonly children: ReactNode
  readonly error?: string
}

/** A single tick box with its sentence beside it. */
export function CheckField({ id, checked, onCheck, children, error }: CheckFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input
          id={id}
          name={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onCheck(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-1 h-5 w-5 flex-none cursor-pointer accent-forest"
        />
        <span className="text-[0.98rem] leading-[1.5]">{children}</span>
      </label>
      <FieldError id={id} text={error} />
    </div>
  )
}

interface FormStepProps {
  readonly number: string
  readonly title: string
  readonly children: ReactNode
}

/** One numbered block of the form: "01 About you". */
export function FormStep({ number, title, children }: FormStepProps) {
  const id = `step-${number}`
  return (
    <section aria-labelledby={id} className="cb-rule grid gap-6 py-8 md:grid-cols-[11rem_1fr] md:gap-10">
      <div>
        <span className="font-mono text-xs text-fern">{number}</span>
        <h2 id={id} className="cb-display mt-1 text-[clamp(1.6rem,2.4vw,2rem)]">
          {title}
        </h2>
      </div>
      <div className="grid gap-6">{children}</div>
    </section>
  )
}
