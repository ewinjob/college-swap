import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { FaShieldAlt } from 'react-icons/fa';
import { getAdminSessionAPI } from '../../services/apiService';

export default function AdminGuard({ children }) {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    getAdminSessionAPI()
      .then(() => { if (active) setStatus('ready'); })
      .catch(() => {
        sessionStorage.removeItem('token');
        if (active) setStatus('signed-out');
      });
    return () => { active = false; };
  }, []);

  if (status === 'signed-out') return <Navigate to="/admin/login" replace />;
  if (status === 'checking') return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300"><div className="flex items-center gap-3 text-sm font-semibold"><FaShieldAlt className="text-sky-400" /> Checking admin access…</div></div>;
  return children;
}
