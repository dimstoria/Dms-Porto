import {describe, expect, it} from 'vitest';
import {buildBriefMailto, validateBrief} from './validateBrief';

const validBrief = {
  name: 'Ayu Lestari',
  email: 'ayu@example.com',
  scope: 'Commercial / Brand Film',
  notes: '30s brand film, shoot in March.',
};

describe('validateBrief', () => {
  it('accepts a complete, valid brief', () => {
    expect(validateBrief(validBrief)).toEqual({});
  });

  it('flags every missing field', () => {
    expect(validateBrief({name: '', email: '', scope: 'Commercial / Brand Film', notes: ''})).toEqual({
      name: 'Please enter your name.',
      email: 'Please enter your email address.',
      notes: 'Please share a brief overview or timeline.',
    });
  });

  it('flags an invalid email address', () => {
    expect(validateBrief({...validBrief, email: 'not-an-email'})).toEqual({
      email: 'Please enter a valid email address.',
    });
  });

  it('trims surrounding whitespace before validating', () => {
    expect(
      validateBrief({...validBrief, name: '  Ayu  ', email: '  ayu@example.com  '}),
    ).toEqual({});
  });
});

describe('buildBriefMailto (option-C email fallback)', () => {
  it('builds a mailto draft addressed to the studio with the brief inside', () => {
    const {subject, summaryText, mailtoHref} = buildBriefMailto(
      validBrief,
      'dimstoria2@gmail.com',
    );
    expect(subject).toBe('[dms porto Brief] Commercial / Brand Film - Ayu Lestari');
    expect(summaryText).toContain('Project Scope: Commercial / Brand Film');
    expect(summaryText).toContain('Client Name: Ayu Lestari');
    expect(summaryText).toContain('Reply Email: ayu@example.com');
    expect(summaryText).toContain('30s brand film, shoot in March.');
    expect(mailtoHref).toBe(
      `mailto:dimstoria2@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText)}`,
    );
  });
});
