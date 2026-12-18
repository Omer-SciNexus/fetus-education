import type { ReactNode } from 'react'
import { ButtonLink, Card, Notice, PageHeader } from '@/components/ui'
import { config } from '@/lib/supabase'

function Doc({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-2xl space-y-6 py-4 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_li]:mt-1 [&_p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">{children}</div>
}

function ContactLink() {
  return (
    <a className="text-peach-700 underline" href={`mailto:${config.supportEmail}`}>
      {config.supportEmail}
    </a>
  )
}

export function HelpPage() {
  return (
    <Doc>
      <PageHeader title="Help" />
      <Notice tone="error" title="If you are worried about your health or your baby">
        Contact your midwife, doctor or maternity unit straight away, or your local emergency number in an
        emergency. Little Bloom cannot assess symptoms or monitor your pregnancy. This includes your baby’s movements:
        if they slow down, stop or change, contact your maternity unit straight away rather than waiting.
      </Notice>

      <h2>Toolkit</h2>
      <ul>
        <li>
          <strong>Week by week</strong> shows typical, rounded information for each week. It is a general guide, not about
          your baby, and it is hidden while pregnancy content is paused.
        </li>
        <li>
          <strong>Little conversations</strong> offers a daily idea for talking or singing to your baby. It is also hidden
          while pregnancy content is paused.
        </li>
        <li>
          <strong>Family plan</strong> entries are private unless you tick “Share with my family partner”. Either of you can
          tick off a shared entry, but only the person who added it can delete it.
        </li>
        <li>
          <strong>Keepsake book</strong> is made in your browser. Use your browser’s print window and choose “Save as PDF” to
          keep a copy.
        </li>
      </ul>

      <h2>Recording a voice memory</h2>
      <ul>
        <li>Your browser asks for microphone permission only when you press Record.</li>
        <li>If permission was refused, allow the microphone for this site in your browser settings, then reload.</li>
        <li>Recordings stop automatically after two minutes.</li>
        <li>Keep the page open until you see <strong>Saved</strong>. If the page closes before that, the recording is lost.</li>
        <li>Recording may stop if your phone locks the screen or you switch apps.</li>
        <li>Please play back any recording you especially want to keep, and download a copy from Settings → Privacy.</li>
      </ul>

      <h2>Add Little Bloom to your home screen</h2>
      <ul>
        <li>
          <strong>iPhone or iPad (Safari):</strong> tap the Share button, then <strong>Add to Home Screen</strong>.
        </li>
        <li>
          <strong>Android (Chrome):</strong> tap the ⋮ menu, then <strong>Add to Home screen</strong> or{' '}
          <strong>Install app</strong>.
        </li>
        <li>
          It then opens like an app, even without a connection. Your activities and memories still need a
          connection to load.
        </li>
      </ul>

      <h2>Partners</h2>
      <ul>
        <li>The account owner creates an invitation link in Family and sends it to their partner themselves.</li>
        <li>Links work once and expire after 48 hours.</li>
        <li>Each person's memories are private unless they choose to share them.</li>
      </ul>

      <h2>Accounts</h2>
      <p>Sign in with Google, or with your email address: we email you a 6-digit code to type in, so there is no password to remember. The code works once and expires after 10 minutes. You can also try the sample activities without an account.</p>

      <h2>Contact</h2>
      <p>
        For product questions, email <ContactLink />.
        Please do not email recordings or detailed health information.
      </p>
    </Doc>
  )
}

export function PrivacyPage() {
  return (
    <Doc>
      <PageHeader title="Privacy notice" subtitle={`Version ${config.policyVersion}`} />

      <h2>Who we are</h2>
      <p>
        Little Bloom is run by Omer as a limited pilot for families in the European Union. Omer is responsible for
        your data (the “controller”). For any privacy question or request, email <ContactLink />.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Your email address and an account identifier, used for sign-in. If you sign in with Google, also your Google account name.</li>
        <li>Optional pregnancy details you choose to give: a stage, an estimated due date or a bump nickname.</li>
        <li>Your preferences, completed activities and favourites.</li>
        <li>
          Memories you create: text notes and short voice recordings. For shared memories we also keep when they were
          shared, and for each of you when you last opened Memories, so we can show what is new from your partner.
        </li>
        <li>Family plan entries you add: packing items, questions for your care provider, baby names, and hearts on names.</li>
        <li>Pseudonymous usage events (for example "activity completed") with no content attached.</li>
      </ul>
      <p>We do not collect medical history, symptoms, precise location, contacts or advertising identifiers.</p>

      <h2>How it is used</h2>
      <p>
        Only to provide the experience you see, to keep it secure, and to understand in aggregate whether the pilot is
        useful. Your pregnancy details only choose which content to show. We do not sell data or show advertising.
      </p>

      <h2>Who can see your data</h2>
      <ul>
        <li>Your memories are visible only to you unless you mark one as shared with your family partner.</li>
        <li>Partners see the owner's pregnancy details only if the owner chooses to share them.</li>
        <li>Content editors cannot browse private memories. Operators may access data only for support or security, and this is limited.</li>
      </ul>

      <h2>Service providers</h2>
      <p>
        Vercel hosts the website, Supabase provides the database, sign-in and file storage, and Google provides
        “Continue with Google” and sends sign-in codes by email (Gmail).
      </p>
      <p>
        Your account and memories are stored by Supabase in the EU (Frankfurt, Germany). Vercel, Supabase and Google
        are US companies, so some data — for example your email address when a code is sent — may be processed
        outside the EU. Each provider works under its data-processing terms, and these transfers rely on the EU
        Standard Contractual Clauses or, where the provider is certified, the EU–US Data Privacy Framework.
      </p>

      <h2>Retention</h2>
      <ul>
        <li>Unsaved recordings stay only in your browser and are discarded when you leave.</li>
        <li>
          Memories are kept until you delete them or the pilot closes. If the pilot ends, we will email you at least
          60 days before so you can download your memories, and all remaining data is deleted within 30 days after it
          closes.
        </li>
        <li>Raw usage events are kept for up to 90 days; afterwards only anonymous totals remain.</li>
        <li>Backups are kept for two weekly generations, so deleted data leaves backups within about two weeks.</li>
      </ul>

      <h2>Your choices and rights</h2>
      <p>
        You can export or delete your data in Settings → Privacy, pause pregnancy content, and revoke partner access.
      </p>
      <p>
        Under the EU General Data Protection Regulation (GDPR) you also have the right to access, correct, delete and
        receive a copy of your data, to restrict or object to how it is used, and to withdraw your consent at any
        time. To use these rights, email <ContactLink />; we reply within one month. You can also complain to the
        data protection authority in your EU country.
      </p>
      <p>Files you have already downloaded, and calendar reminders you imported, are copies outside Little Bloom that we cannot delete.</p>
    </Doc>
  )
}

export function TermsPage() {
  return (
    <Doc>
      <PageHeader title="Pilot terms" subtitle={`Version ${config.policyVersion}`} />
      <h2>What the pilot is</h2>
      <p>
        A free, limited trial for up to 50 families, run by Omer, to find out whether Little Bloom is useful. Features
        may change, and the pilot may end. If it ends, we will email you at least 60 days before so you can download
        your memories.
      </p>
      <h2>Not medical care</h2>
      <p>
        Little Bloom provides bonding activities and a memory space. It does not diagnose, monitor or advise on
        pregnancy or fetal health, and makes no claims about effects on a baby's development or intelligence.
      </p>
      <h2>Availability</h2>
      <p>
        The pilot runs on free service tiers with no uptime guarantee. The service may be unavailable at times, and
        up to a week of changes could be lost after a serious incident. Please download memories that matter to you.
      </p>
      <h2>Acceptable use</h2>
      <ul>
        <li>Only upload recordings you have the right to share, and do not record other people without their agreement.</li>
        <li>Do not upload copyrighted music recordings.</li>
        <li>Do not attempt to access other families' data.</li>
      </ul>
      <h2>Ending participation</h2>
      <p>You can stop at any time and delete your account from Settings → Privacy.</p>
      <h2>Contact</h2>
      <p>
        Questions about these terms: email <ContactLink />.
      </p>
    </Doc>
  )
}

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-12">
      <Card>
        <h1 className="text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-ink-soft">This page does not exist or is no longer available.</p>
        <div className="mt-5">
          <ButtonLink to="/">Go home</ButtonLink>
        </div>
      </Card>
    </div>
  )
}
