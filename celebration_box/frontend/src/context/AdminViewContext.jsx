import React, { createContext, useContext, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminViewContext = createContext(null);

export function AdminViewProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const enterConsole = useCallback(() => {
    navigate('/admin');
  }, [navigate]);

  const enterStorefront = useCallback(() => {
    navigate('/');
  }, [navigate]);

  const isConsoleMode = location.pathname.startsWith('/admin');

  return (
    <AdminViewContext.Provider
      value={{
        isConsoleMode,
        enterConsole,
        enterStorefront,
      }}
    >
      {children}
    </AdminViewContext.Provider>
  );
}

export function useAdminView() {
  const ctx = useContext(AdminViewContext);
  if (!ctx) {
    throw new Error('useAdminView must be used within AdminViewProvider');
  }
  return ctx;
}
