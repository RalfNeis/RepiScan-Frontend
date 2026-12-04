import { useAuth } from './context/AuthContext';
import { createBrowserRouter, Navigate, useSearchParams } from 'react-router';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { ScanHistory } from './pages/ScanHistory';
import { ScanDetail } from './pages/ScanDetail';
import { EmployeeManagement } from './pages/EmployeeManagement';
import { PatientRecords } from './pages/PatientRecords';
import { Diagnosis } from './pages/Diagnosis';
import { Reports } from './pages/Reports';
import { RegisterPatient } from './pages/RegisterPatient';
import { AccountSettings } from './pages/AccountSettings';
import { DoctorProfile } from './pages/DoctorProfile';

function AdminAccounts() {
  return useAuth().user?.role === 'admin' ? <EmployeeManagement /> : <Navigate to='/' replace />;
}

function RadiologistDiagnosis() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const scanId = params.get('scan_id');
  if (scanId && /^\d+$/.test(scanId)) return <Navigate to={`/scan-history/${scanId}`} replace />;
  return user?.role === 'radiologist' ? <Diagnosis /> : <Navigate to='/' replace />;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: Login,
  },
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'employees', Component: AdminAccounts },
      { path: 'patients', Component: PatientRecords },
      { path: 'diagnosis', Component: RadiologistDiagnosis },
      { path: 'scan-history', Component: ScanHistory },
      { path: 'scan-history/:scanId', Component: ScanDetail },
      { path: 'reports', Component: Reports },
      { path: 'patients/new', Component: RegisterPatient },
      { path: 'settings', Component: AccountSettings },
      { path: 'profile/:id', Component: DoctorProfile },
    ],
  },
  {
    path: '*',
    Component: () => <Navigate to="/" replace />,
  },
]);
