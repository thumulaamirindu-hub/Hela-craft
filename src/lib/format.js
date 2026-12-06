export const formatLKR = (amount) => {
  const value = Number(amount) || 0;
  return `LKR ${value.toLocaleString('en-LK')}`;
};

export const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const slugify = (value = '') =>
  value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const orderStatusMeta = {
  pending_payment: { label: 'Awaiting payment', tone: 'bg-amber-100 text-amber-900 border-amber-300' },
  receipt_submitted: { label: 'Receipt sent', tone: 'bg-blue-100 text-blue-900 border-blue-300' },
  paid: { label: 'Paid', tone: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  shipped: { label: 'Shipped', tone: 'bg-indigo-100 text-indigo-900 border-indigo-300' },
  delivered: { label: 'Delivered', tone: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  cancelled: { label: 'Cancelled', tone: 'bg-rose-100 text-rose-900 border-rose-300' },
};

export const orderStatusOptions = Object.keys(orderStatusMeta);

export const SRI_LANKA_DISTRICTS = [
  'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo', 'Galle', 'Gampaha',
  'Hambantota', 'Jaffna', 'Kalutara', 'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala',
  'Mannar', 'Matale', 'Matara', 'Monaragala', 'Mullaitivu', 'Nuwara Eliya',
  'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya',
];