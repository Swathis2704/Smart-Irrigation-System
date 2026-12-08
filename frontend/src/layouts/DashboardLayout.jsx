import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { Topbar } from '../components/layout/Topbar';
import { useApp } from '../context/AppContext';
import { AuthPage } from '../pages/AuthPage';

export function DashboardLayout() {
  const { user, logout } = useApp();
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
  };

  if (!user.authenticated) {
    return (
      <div className="min-h-screen bg-surface-muted px-4 py-6">
        <AuthPage />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-surface-muted">
      <Sidebar onRequestLogout={() => setLogoutModalOpen(true)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <Dialog open={logoutModalOpen} onClose={() => setLogoutModalOpen(false)}>
        <DialogTitle>Confirm Logout</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Sign out of your current AgriFlow session? In Phase 3 this will revoke your JWT
            session token.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLogoutModalOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleConfirmLogout} color="error" variant="contained">
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
