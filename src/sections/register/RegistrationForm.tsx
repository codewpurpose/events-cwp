'use client'

import { useRef, useState, type FormEvent } from 'react'
import {
  EXPERIENCE_OPTIONS,
  HEARD_FROM_OPTIONS,
  LANGUAGE_OPTIONS,
  TEAM_OPTIONS,
  emptyRegistration,
  hasTeammates,
  needsGuardian,
  submitRegistration,
  validateRegistration,
  type RegistrationErrors,
  type RegistrationResult,
  type RegistrationValues,
} from '@/lib/registration'
import { forgetRegistration, rememberRegistration, useRememberedRegistration } from '@/lib/registrationMemory'
import { SITE } from '@/lib/site'
import { useIsStaticRender } from '@/lib/staticRender'
import { CheckField, ChoiceGroup, FormStep, TextField } from './fields'
import { DiscordJoin } from './DiscordJoin'
import { RegistrationDone } from './RegistrationDone'

type Status = 'editing' | 'sending' | RegistrationResult

const LANGUAGE_CHOICES = LANGUAGE_OPTIONS.map((language) => ({ value: language, label: language }))
const HEARD_CHOICES = HEARD_FROM_OPTIONS.map((place) => ({ value: place, label: place }))

function toggle(list: readonly string[], value: string): readonly string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
}

/** Send keyboard and screen-reader users to the first answer that needs a fix, in page order. */
function focusFirstProblem(form: HTMLFormElement | null, fields: readonly string[]) {
  const target = Array.from(form?.elements ?? []).find((element) => element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? fields.includes(element.name) : false)
  if (target instanceof HTMLElement) target.focus()
}

/** The hackathon sign-up form. Checks answers in the browser, then posts them to the sign-up sheet. */
export function RegistrationForm() {
  const [values, setValues] = useState<RegistrationValues>(() => emptyRegistration())
  const [errors, setErrors] = useState<RegistrationErrors>({})
  const [status, setStatus] = useState<Status>('editing')
  const formRef = useRef<HTMLFormElement>(null)
  const remembered = useRememberedRegistration()
  // The still version can't check or send answers, so its button stays off.
  const isStatic = useIsStaticRender()

  const set = <K extends keyof RegistrationValues>(key: K) => (value: RegistrationValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // A blank time zone means "use mine": fill it from the device rather than asking again.
    const answers = values.timeZone.trim() ? values : { ...values, timeZone: deviceTimeZone() }
    setValues(answers)
    const found = validateRegistration(answers)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setStatus('editing')
      focusFirstProblem(formRef.current, Object.keys(found))
      return
    }
    setStatus('sending')
    const result = await submitRegistration(SITE.registrationUrl, answers)
    if (result === 'sent') rememberRegistration(answers.name)
    setStatus(result)
  }

  function registerSomeoneElse() {
    forgetRegistration()
    setValues(emptyRegistration())
    setErrors({})
    setStatus('editing')
  }

  if (status === 'sent' || status === 'spam') return <RegistrationDone name={values.name.trim()} onRegisterAnother={registerSomeoneElse} />
  if (status === 'editing' && remembered !== null) {
    return <RegistrationDone variant="already" name={remembered} onRegisterAnother={registerSomeoneElse} />
  }

  const isMinor = needsGuardian(values)
  const errorCount = Object.values(errors).filter(Boolean).length

  return (
    <form ref={formRef} method="post" noValidate onSubmit={handleSubmit} aria-label="Hackathon registration">
      <FormStep number="01" title="About you">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField id="name" label="Your name" autoComplete="name" value={values.name} onValue={set('name')} error={errors.name} maxLength={80} />
          <TextField id="age" label="Your age" inputMode="numeric" value={values.age} onValue={set('age')} error={errors.age} hint="The hackathon is for ages 13 and up." maxLength={3} />
        </div>
        <TextField id="email" type="email" label="Email" autoComplete="email" value={values.email} onValue={set('email')} error={errors.email} hint="We'll send the date and joining details here." maxLength={254} />
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField id="discord" label="Discord username" autoComplete="off" spellCheck={false} value={values.discord} onValue={set('discord')} error={errors.discord} hint="The hackathon runs on our Discord." placeholder="coolcoder_42" />
          <TextField id="timeZone" label="Time zone or city" value={values.timeZone} onValue={set('timeZone')} onFocus={() => values.timeZone || set('timeZone')(deviceTimeZone())} error={errors.timeZone} hint="So we can plan times that work. We fill in your device's." maxLength={100} />
        </div>
        <DiscordJoin joined={values.joinedDiscord} onJoined={set('joinedDiscord')} error={errors.joinedDiscord} />
      </FormStep>

      <FormStep number="02" title="Your team">
        <ChoiceGroup name="team" legend="How many teammates will you have?" hint="Teams are up to 3 people, including you." choices={TEAM_OPTIONS} selected={values.team} onSelect={(value) => set('team')(value as RegistrationValues['team'])} error={errors.team} columns="grid-cols-2 lg:grid-cols-4" />
        {hasTeammates(values.team) && (
          <TextField id="teammates" label="Teammates' names or Discord usernames" optional value={values.teammates} onValue={set('teammates')} hint="Each teammate fills in this form too." maxLength={200} />
        )}
      </FormStep>

      <FormStep number="03" title="Your coding">
        <ChoiceGroup name="experience" legend="How much have you coded?" hint="Beginners are very welcome. This just helps us plan help sessions." choices={EXPERIENCE_OPTIONS} selected={values.experience} onSelect={(value) => set('experience')(value as RegistrationValues['experience'])} error={errors.experience} columns="sm:grid-cols-3" />
        <ChoiceGroup name="languages" legend="What might you build with?" optional hint="Pick any. You can change your mind on the day." choices={LANGUAGE_CHOICES} selected={values.languages} onSelect={(value) => set('languages')(toggle(values.languages, value))} columns="grid-cols-2 sm:grid-cols-4" />
      </FormStep>

      {isMinor && (
        <FormStep number="04" title="Parent or guardian">
          <p className="text-soft">Because you're under 18, we need a parent or guardian to know you're taking part. We'll only email them about the hackathon.</p>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField id="guardianName" label="Their name" value={values.guardianName} onValue={set('guardianName')} error={errors.guardianName} maxLength={80} />
            <TextField id="guardianEmail" type="email" label="Their email" value={values.guardianEmail} onValue={set('guardianEmail')} error={errors.guardianEmail} maxLength={254} />
          </div>
          <CheckField id="guardianConsent" checked={values.guardianConsent} onCheck={set('guardianConsent')} error={errors.guardianConsent}>
            My parent or guardian knows about this and says I can take part.
          </CheckField>
        </FormStep>
      )}

      <FormStep number={isMinor ? '05' : '04'} title="Last bits">
        <ChoiceGroup name="heardFrom" legend="How did you hear about it?" optional choices={HEARD_CHOICES} selected={values.heardFrom} onSelect={(value) => set('heardFrom')(values.heardFrom === value ? '' : value)} columns="grid-cols-2 sm:grid-cols-3" />
        <TextField id="notes" label="Anything we should know?" optional multiline value={values.notes} onValue={set('notes')} error={errors.notes} hint="Accessibility needs, questions, ideas you're excited about." maxLength={500} />
        <CheckField id="rulesAgree" checked={values.rulesAgree} onCheck={set('rulesAgree')} error={errors.rulesAgree}>
          I&rsquo;ll be kind to everyone and follow the CodeWithPurpose Discord rules.
        </CheckField>
        <CheckField id="shareConsent" checked={values.shareConsent} onCheck={set('shareConsent')}>
          CodeWithPurpose can show my project on its website and Instagram. <span className="text-quiet">(optional)</span>
        </CheckField>
        {/* A trap for spam bots: hidden from people and screen readers. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="website">Leave this empty</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(event) => set('website')(event.target.value)} />
        </div>
      </FormStep>

      <noscript>
        <p className="mb-6 font-semibold text-brick">
          Turn on JavaScript to register, or email{' '}
          <a href={`mailto:${SITE.email}`} className="underline underline-offset-4">
            {SITE.email}
          </a>
          .
        </p>
      </noscript>
      <div className="cb-rule flex flex-wrap items-center justify-between gap-4 pt-8">
        <p role="status" className="text-[0.95rem] text-soft">
          {status === 'closed' && <span className="font-semibold text-brick">Sign-ups aren&rsquo;t open yet. Join the Discord to hear the moment they are.</span>}
          {status === 'busy' && <span className="font-semibold text-brick">Lots of people are signing up right now. Wait a minute, then press Register again.</span>}
          {status === 'failed' && <span className="font-semibold text-brick">That didn&rsquo;t send. Check your connection and try again, or email {SITE.email}.</span>}
          {status === 'editing' && errorCount > 0 && <span className="font-semibold text-brick">{errorCount === 1 ? 'One answer needs' : `${errorCount} answers need`} a fix above.</span>}
          {status === 'editing' && errorCount === 0 && 'We only use this to run the hackathon.'}
        </p>
        <button type="submit" disabled={isStatic || status === 'sending'} className="cb-pill cb-pill-leaf min-w-[11rem] disabled:cursor-wait disabled:opacity-70">
          {status === 'sending' ? 'Sending…' : 'Register'}
          {status !== 'sending' && <span aria-hidden="true">→</span>}
        </button>
      </div>
    </form>
  )
}
