/**
 * Project-brief validation and the mailto fallback used by the contact form.
 *
 * There is no form service or server inbox on a static-only deployment, so a
 * valid brief is handed to the visitor as a pre-filled email draft
 * (mailto). These helpers are pure so they can be unit-tested without
 * rendering the app; `handleSubmitInquiry` in App.tsx calls them.
 */

export interface BriefInput {
  name: string;
  email: string;
  scope: string;
  notes: string;
}

export interface BriefValidationErrors {
  name?: string;
  email?: string;
  notes?: string;
}

export function validateBrief(input: BriefInput): BriefValidationErrors {
  const nextErrors: BriefValidationErrors = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedNotes = input.notes.trim();

  if (!trimmedName) {
    nextErrors.name = 'Please enter your name.';
  }
  if (!trimmedEmail) {
    nextErrors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    nextErrors.email = 'Please enter a valid email address.';
  }
  if (!trimmedNotes) {
    nextErrors.notes = 'Please share a brief overview or timeline.';
  }

  return nextErrors;
}

export interface BriefMailto {
  subject: string;
  summaryText: string;
  mailtoHref: string;
}

export function buildBriefMailto(input: BriefInput, studioEmail: string): BriefMailto {
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedNotes = input.notes.trim();
  const subject = `[dms porto Brief] ${input.scope} - ${trimmedName}`;
  const summaryText = [
    `Project Scope: ${input.scope}`,
    `Client Name: ${trimmedName}`,
    `Reply Email: ${trimmedEmail}`,
    '',
    'Brief & Timeline:',
    trimmedNotes,
  ].join('\n');
  const mailtoHref = `mailto:${studioEmail}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(summaryText)}`;
  return {subject, summaryText, mailtoHref};
}
