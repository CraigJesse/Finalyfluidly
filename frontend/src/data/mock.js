/* ------------------------------------------------------------------
   MOCK DATA
   Replace these with API calls when the backend is ready.
------------------------------------------------------------------- */

export const BLOOD_TYPES = [
  { id: 'a-pos', label: 'A+', name: 'A Positive', available: 24, reserved: 6, expiringSoon: 3, expired: 2 },
  { id: 'a-neg', label: 'A-', name: 'A Negative', available: 8, reserved: 2, expiringSoon: 1, expired: 0 },
  { id: 'b-pos', label: 'B+', name: 'B Positive', available: 18, reserved: 4, expiringSoon: 2, expired: 1 },
  { id: 'b-neg', label: 'B-', name: 'B Negative', available: 4, reserved: 1, expiringSoon: 1, expired: 0 },
  { id: 'o-pos', label: 'O+', name: 'O Positive', available: 32, reserved: 8, expiringSoon: 4, expired: 3 },
  { id: 'o-neg', label: 'O-', name: 'O Negative', available: 6, reserved: 3, expiringSoon: 2, expired: 1 },
  { id: 'ab-pos', label: 'AB+', name: 'AB Positive', available: 12, reserved: 2, expiringSoon: 1, expired: 0 },
  { id: 'ab-neg', label: 'AB-', name: 'AB Negative', available: 2, reserved: 0, expiringSoon: 0, expired: 0 },
];

// Below this many available units, a blood type is shown as "low stock".
export const LOW_STOCK_THRESHOLD = 5;

// Which donor blood types can be given to a patient of each type.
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

const NAMES = [
  'John Doe', 'Maria Clara', 'Juan Luna', 'Ana Reyes', 'Pedro Santos', 'Liza Cruz',
  'Mark Garcia', 'Rosa Lim', 'Carlo Mendoza', 'Bea Navarro', 'Rico Ramos', 'Gina Flores',
  'Paolo Tan', 'Nina Castro', 'Leo Aquino', 'Tina Bautista', 'Eric Diaz', 'Joy Villanueva',
  'Ken Soriano', 'Lara Pascual', 'Ivan Ocampo', 'Mia Salazar', 'Dan Rivera', 'Sam Torres',
  'Ella Dizon', 'Noel Padilla',
];
const TYPE_LABELS = BLOOD_TYPES.map((b) => b.label);
const BRANCHES = ['Sta. Mesa Branch', 'Navotas Branch', 'Quezon City Branch', 'Makati Branch'];

const pad = (n) => String(n).padStart(2, '0');
export const formatDate = (d) =>
  `${d.toLocaleString('en-US', { month: 'short' })}. ${pad(d.getDate())}, ${d.getFullYear()}`;
const daysFrom = (base, offset) => {
  const d = new Date(base);
  d.setDate(d.getDate() + offset);
  return d;
};
const BASE = new Date('2026-12-02');
const phone = (i) => `09${pad(10 + (i % 80))} ${String(100 + i * 7).slice(-3)} ${String(1000 + i * 13).slice(-4)}`;

/* ------------------------- Donations ------------------------- */

export const DONATIONS = Array.from({ length: 26 }, (_, i) => ({
  id: `DN-${String(1001 + i)}`,
  donorId: `DR-${String(2001 + (i % 20))}`,
  donorName: NAMES[i % NAMES.length],
  bloodType: TYPE_LABELS[i % 8],
  date: formatDate(daysFrom(BASE, -i)),
  location: BRANCHES[i % BRANCHES.length],
  units: 1,
  contact: phone(i),
}));

/* ------------------------- Donors ------------------------- */

export const DONORS = Array.from({ length: 26 }, (_, i) => ({
  id: `DR-${String(2001 + i)}`,
  name: NAMES[i % NAMES.length],
  bloodType: TYPE_LABELS[i % 8],
  sex: i % 3 === 0 ? 'Male' : 'Female',
  birthday: 'December 02, 2000',
  email: `${NAMES[i % NAMES.length].toLowerCase().replace(' ', '.')}@gmail.com`,
  contact: phone(i),
  address: 'Sta. Mesa, Manila',
  credits: 2 + (i % 5) * 2,
  lastDonation: formatDate(daysFrom(BASE, -(i * 3))),
  history: DONATIONS.filter((d) => d.donorId === `DR-${String(2001 + i)}`).slice(0, 4),
}));
DONORS.forEach((d) => {
  d.totalDonations = d.history.length + (d.credits % 4);
});

/* ------------------------- Patients ------------------------- */

const STATUSES = ['Fulfilled', 'Pending', 'Unavailable', 'Fulfilled'];

export const PATIENTS = Array.from({ length: 26 }, (_, i) => {
  const history = Array.from({ length: 1 + (i % 4) }, (_, j) => ({
    id: `RQ-${3001 + i * 10 + j}`,
    date: formatDate(daysFrom(BASE, -(i + j * 5))),
    unitsNeeded: 1 + ((i + j) % 4),
    unitsReceived: (i + j) % 3,
    status: STATUSES[(i + j) % STATUSES.length],
  }));
  return {
    id: `PT-${4001 + i}`,
    name: NAMES[(i + 5) % NAMES.length],
    bloodType: TYPE_LABELS[(i + 3) % 8],
    sex: i % 2 === 0 ? 'Female' : 'Male',
    birthday: 'December 02, 2000',
    email: `${NAMES[(i + 5) % NAMES.length].toLowerCase().replace(' ', '.')}@gmail.com`,
    contact: phone(i + 9),
    address: 'Sta. Mesa, Manila',
    illness: 'Sta. Mesa Manila',
    history,
  };
});

/* ------------------------- Patient requests ------------------------- */

const REQUEST_STATUSES = ['Pending', 'Approved', 'Processing', 'Fulfilled', 'Cancelled'];

export const REQUESTS = Array.from({ length: 26 }, (_, i) => ({
  id: `RQ-${5001 + i}`,
  patientName: NAMES[(i + 2) % NAMES.length],
  bloodType: TYPE_LABELS[i % 8],
  units: 1 + (i % 4),
  date: formatDate(daysFrom(BASE, -i)),
  status: REQUEST_STATUSES[i % 5],
}));

/* ------------------------- Blood units (bags) ------------------------- */

const BAG_STATUSES = ['Available', 'Pending', 'Reserved', 'Expired', 'Released'];

export function getBagsForType(typeId) {
  const idx = BLOOD_TYPES.findIndex((b) => b.id === typeId);
  return Array.from({ length: 26 }, (_, i) => ({
    bag: `BG-${idx + 1}${String(100 + i)}`,
    donationId: `DN-${1001 + i}`,
    collected: formatDate(daysFrom(BASE, -(10 + i))),
    expiry: formatDate(daysFrom(BASE, 35 - i)),
    status: BAG_STATUSES[(i + idx) % BAG_STATUSES.length],
  }));
}
