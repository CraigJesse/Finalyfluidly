import { createContext, useContext, useState } from 'react';
import {
  BLOOD_TYPES,
  REQUESTS,
  DONATIONS,
  DONORS,
  PATIENTS,
  formatDate,
} from './mock.js';

/* ------------------------------------------------------------------
   APP DATA (in memory)

   Holds the lists shared between pages so changes show up everywhere,
   e.g. approving a request lowers the blood stock on the inventory page.
   Swap the useState calls for API calls when the backend is ready.
------------------------------------------------------------------- */

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [bloodTypes, setBloodTypes] = useState(BLOOD_TYPES);
  const [requests, setRequests] = useState(REQUESTS);
  const [donations, setDonations] = useState(DONATIONS);
  const [donors, setDonors] = useState(DONORS);
  const [patients, setPatients] = useState(PATIENTS);

  const today = () => formatDate(new Date());

  // Approve a request using units of the chosen donor blood type
  const approveRequest = (requestId, donorLabel) => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;
    setBloodTypes((list) =>
      list.map((b) =>
        b.label === donorLabel
          ? { ...b, available: Math.max(0, b.available - req.units) }
          : b
      )
    );
    setRequests((list) =>
      list.map((r) => (r.id === requestId ? { ...r, status: 'Approved' } : r))
    );
  };

  const markNoStock = (requestId) =>
    setRequests((list) =>
      list.map((r) => (r.id === requestId ? { ...r, status: 'Cancelled' } : r))
    );

  const addDonor = (donor) => {
    const id = `DR-${2001 + donors.length}`;
    setDonors((list) => [
      {
        id,
        totalDonations: 0,
        credits: 0,
        lastDonation: '—',
        history: [],
        address: '',
        birthday: '',
        ...donor,
      },
      ...list,
    ]);
  };

  // Records a new donation: adds it to the donor's history, the donation
  // list, and the inventory for that blood type.
  // `details` comes from the Record Donation form: { bloodType, date, location, units }
  const recordDonation = (donorId, details = {}) => {
    const donor = donors.find((d) => d.id === donorId);
    if (!donor) return;
    const donation = {
      id: `DN-${1001 + donations.length}`,
      donorId: donor.id,
      donorName: donor.name,
      bloodType: details.bloodType ?? donor.bloodType,
      date: details.date ?? today(),
      location: details.location ?? 'Sta. Mesa Branch',
      units: details.units ?? 1,
      contact: donor.contact,
    };
    setDonations((list) => [donation, ...list]);
    setDonors((list) =>
      list.map((d) =>
        d.id === donorId
          ? {
              ...d,
              totalDonations: d.totalDonations + 1,
              credits: d.credits + 1,
              lastDonation: donation.date,
              history: [donation, ...d.history],
            }
          : d
      )
    );
    setBloodTypes((list) =>
      list.map((b) =>
        b.label === donation.bloodType ? { ...b, available: b.available + donation.units } : b
      )
    );
  };

  const addPatient = (patient) => {
    const id = `PT-${4001 + patients.length}`;
    setPatients((list) => [{ id, history: [], address: '', birthday: '', illness: '', ...patient }, ...list]);
  };

  // Creates a new blood request for a patient (shows in their history and the requests list)
  const addPatientRequest = (patientId) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return;
    const id = `RQ-${5001 + requests.length}`;
    const date = today();
    setRequests((list) => [
      { id, patientName: patient.name, bloodType: patient.bloodType, units: 1, date, status: 'Pending' },
      ...list,
    ]);
    setPatients((list) =>
      list.map((p) =>
        p.id === patientId
          ? {
              ...p,
              history: [{ id, date, unitsNeeded: 1, unitsReceived: 0, status: 'Pending' }, ...p.history],
            }
          : p
      )
    );
  };

  return (
    <DataContext.Provider
      value={{
        bloodTypes,
        requests,
        donations,
        donors,
        patients,
        approveRequest,
        markNoStock,
        addDonor,
        recordDonation,
        addPatient,
        addPatientRequest,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside <DataProvider>');
  return ctx;
}
