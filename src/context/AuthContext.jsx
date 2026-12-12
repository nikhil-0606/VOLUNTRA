import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { voluntraService } from '../services/voluntraService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshNotifications = useCallback(async (targetUserId) => {
    const uid = targetUserId || user?.id;
    if (!uid) {
      setNotifications([]);
      return;
    }
    const items = await voluntraService.getNotifications(uid);
    setNotifications(items);
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const current = await voluntraService.getSessionUser();
        if (active) {
          setUser(current);
          if (current?.id) {
            const items = await voluntraService.getNotifications(current.id);
            if (active) setNotifications(items);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const loggedIn = await voluntraService.login(credentials);
    setUser(loggedIn);
    await refreshNotifications(loggedIn.id);
    showToast(`Welcome back, ${loggedIn.fullName}!`, 'success');
    return loggedIn;
  };

  const registerVolunteer = async (payload) => {
    const created = await voluntraService.registerVolunteer(payload);
    setUser(created);
    await refreshNotifications(created.id);
    showToast('Volunteer account created! Welcome to Voluntra.', 'success');
    return created;
  };

  const registerOrganization = async (payload) => {
    const created = await voluntraService.registerOrganization(payload);
    setUser(created);
    await refreshNotifications(created.id);
    showToast('Organization registered! Your dashboard is ready.', 'success');
    return created;
  };

  const updateProfile = async (updates) => {
    if (!user) return null;
    const updated = await voluntraService.updateUserProfile(user.id, updates);
    setUser(updated);
    showToast('Profile updated successfully.', 'success');
    return updated;
  };

  const logout = async () => {
    await voluntraService.logout();
    setUser(null);
    setNotifications([]);
    showToast('You have been signed out.', 'info');
  };

  const markAllNotificationsRead = async () => {
    if (!user) return;
    await voluntraService.markNotificationsRead(user.id);
    await refreshNotifications(user.id);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        notifications,
        unreadCount,
        toasts,
        showToast,
        dismissToast,
        login,
        logout,
        registerVolunteer,
        registerOrganization,
        updateProfile,
        refreshNotifications,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
