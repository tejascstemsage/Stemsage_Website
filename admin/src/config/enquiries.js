/* Shared by the Enquiries page and the Dashboard. */
export const STATUS = {
  NEW: { label: 'New', style: 'bg-red-100 text-red-800' },
  IN_REVIEW: { label: 'In progress', style: 'bg-amber-100 text-amber-800' },
  REPLIED: { label: 'Replied', style: 'bg-green-100 text-green-800' },
  ARCHIVED: { label: 'Closed', style: 'bg-slate-200 text-slate-700' },
};

// what the person wants, in a few words
export const topicOf = (e) => (e.kind === 'demo' ? 'Demo request' : e.about || e.subject);

export const when = (d, time = false) =>
  new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', ...(time && { hour: 'numeric', minute: '2-digit' }) });

const PHONE = '+91 99225 52891';
const first = (e) => e.name.trim().split(/\s+/)[0];

/* First words for a reply. They are only a start: read and change them before sending. */
export function starters(e, sender) {
  const wrap = (body) => `Hello ${first(e)},\n\n${body}\n\nRegards,\n${sender}\nSTEMSAGE\n${PHONE}`;
  const about = e.about ? ` about ${e.about}` : '';
  const topics = e.interests.length ? ` We will show you: ${e.interests.join(', ')}.` : '';
  return [
    {
      label: 'Fix a demo time',
      subject: 'Your STEMSAGE demo',
      text: wrap(`Thank you for asking for a demo${e.school ? ` for ${e.school}` : ''}.${topics}\n\nWhich day and time suits you?`),
    },
    {
      label: 'Ask for details',
      subject: `Your enquiry${about}`,
      text: wrap(`Thank you for your enquiry${about}. To help you better, please tell us:\n\n1. The classes or grades\n2. The number of students\n3. Your city\n4. When you would like to start`),
    },
    {
      label: 'Ask for a good time to call',
      subject: `Your enquiry${about}`,
      text: wrap(`Thank you for your enquiry${about}. We would like to call you and answer your questions.\n\nWhat is a good time, and is ${e.phone || 'there a number'} the best number to reach you${e.phone ? '' : ' on'}?`),
    },
  ];
}
