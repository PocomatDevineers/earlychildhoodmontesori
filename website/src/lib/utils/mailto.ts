interface MailtoOptions {
  to: string;
  subject: string;
  body: string;
}

export function buildMailto({ to, subject, body }: MailtoOptions): string {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}