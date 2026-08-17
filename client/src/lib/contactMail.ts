export function buildContactMailto({
  name,
  email,
  message,
}: {
  name: string;
  email: string;
  message: string;
}) {
  const subject = `رسالة من البورتفوليو — ${name.trim()}`;
  const body = `الاسم: ${name.trim()}\nالبريد الإلكتروني: ${email.trim()}\n\nالرسالة:\n${message.trim()}`;

  return `mailto:mikhw@outlook.sa?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
