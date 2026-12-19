export const COMPATIBLE_DONORS = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
};

export const CAN_GIVE_TO = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
};

export const TRACKER_STEPS = [
  {
    stageIndex: 0,
    label: 'Request Sent',
    note: 'Your request is currently being reviewed. It may take a couple of minutes for the request to be approved. Please stand by.',
  },
  {
    stageIndex: 1,
    label: 'Under Review',
    note: 'The blood bank is checking its stock and verifying your request.',
  },
  {
    stageIndex: 2,
    label: 'Approved',
    note: 'Your request was approved. Please prepare to pick up the blood at the blood bank.',
  },
  {
    stageIndex: 3,
    label: 'Released',
    note: 'Your blood has been released. Please coordinate with the blood bank staff.',
  },
];

export function statusToStageIndex(status) {
  switch (status) {
    case 'Pending':
      return 0;
    case 'Processing':
      return 1;
    case 'Approved':
      return 2;
    case 'Fulfilled':
      return 3;
    default:
      return 0;
  }
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return '—';
  const raw = String(isoDate).slice(0, 10);
  const d = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(d.getTime())) return String(isoDate);
  const month = d.toLocaleString('en-US', { month: 'short' });
  const day = String(d.getDate()).padStart(2, '0');
  return `${month}. ${day}, ${d.getFullYear()}`;
}

export async function getBloodTypeMap(connOrQuery) {
  const rows = typeof connOrQuery === 'function'
    ? await connOrQuery('SELECT id, slug, label, name FROM blood_types ORDER BY id')
    : (await connOrQuery.execute('SELECT id, slug, label, name FROM blood_types ORDER BY id'))[0];
  const byLabel = new Map();
  const bySlug = new Map();
  const byId = new Map();
  for (const r of rows) {
    byLabel.set(r.label, r);
    bySlug.set(r.slug, r);
    byId.set(r.id, r);
  }
  return { rows, byLabel, bySlug, byId };
}
