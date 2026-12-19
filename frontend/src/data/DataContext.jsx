import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { getApiError } from '../lib/api.js';
import { useAuth } from '../auth/AuthContext.jsx';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [bloodTypes, setBloodTypes] = useState([]);
  const [requests, setRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [donors, setDonors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [bloodBanks, setBloodBanks] = useState([]);
  const [donationsThisMonth, setDonationsThisMonth] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const [overviewRes, donationsRes, donorsRes, patientsRes, banksRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/donations'),
        api.get('/admin/donors'),
        api.get('/admin/patients'),
        api.get('/blood-banks'),
      ]);
      setBloodTypes(overviewRes.data.bloodTypes || []);
      setRequests(overviewRes.data.requests || []);
      setDonationsThisMonth(Number(overviewRes.data.donationsThisMonth || 0));
      setDonations(donationsRes.data.donations || []);
      setDonors(donorsRes.data.donors || []);
      setPatients(patientsRes.data.patients || []);
      setBloodBanks(banksRes.data.bloodBanks || []);
    } catch (err) {
      setError(getApiError(err, 'Failed to load admin portal data from MySQL.'));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return undefined;
    let active = true;
    Promise.all([
      api.get('/admin/overview'),
      api.get('/admin/donations'),
      api.get('/admin/donors'),
      api.get('/admin/patients'),
      api.get('/blood-banks'),
    ])
      .then(([overviewRes, donationsRes, donorsRes, patientsRes, banksRes]) => {
        if (!active) return;
        setBloodTypes(overviewRes.data.bloodTypes || []);
        setRequests(overviewRes.data.requests || []);
        setDonationsThisMonth(Number(overviewRes.data.donationsThisMonth || 0));
        setDonations(donationsRes.data.donations || []);
        setDonors(donorsRes.data.donors || []);
        setPatients(patientsRes.data.patients || []);
        setBloodBanks(banksRes.data.bloodBanks || []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiError(err, 'Failed to load admin portal data from MySQL.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAdmin]);

  const approveRequest = async (requestId, donorLabel) => {
    await api.post(`/admin/requests/${encodeURIComponent(requestId)}/approve`, {
      donorBloodType: donorLabel,
    });
    await refresh();
  };

  const processRequest = async (requestId) => {
    await api.post(`/admin/requests/${encodeURIComponent(requestId)}/process`);
    await refresh();
  };

  const fulfillRequest = async (requestId) => {
    await api.post(`/admin/requests/${encodeURIComponent(requestId)}/fulfill`);
    await refresh();
  };

  const markNoStock = async (requestId) => {
    await api.post(`/admin/requests/${encodeURIComponent(requestId)}/no-stock`);
    await refresh();
  };

  const addDonor = async (donor) => {
    await api.post('/admin/donors', donor);
    await refresh();
  };

  const recordDonation = async (donorId, details = {}) => {
    await api.post(`/admin/donors/${encodeURIComponent(donorId)}/donations`, details);
    await refresh();
  };

  const addPatient = async (patient) => {
    await api.post('/admin/patients', patient);
    await refresh();
  };

  const addPatientRequest = async (patientId, units = 1) => {
    await api.post(`/admin/patients/${encodeURIComponent(patientId)}/requests`, { units });
    await refresh();
  };

  return (
    <DataContext.Provider
      value={{
        bloodTypes,
        requests,
        donations,
        donors,
        patients,
        bloodBanks,
        donationsThisMonth,
        loading,
        error,
        refresh,
        approveRequest,
        processRequest,
        fulfillRequest,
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

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside <DataProvider>');
  return ctx;
}
