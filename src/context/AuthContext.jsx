import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signUp,
  signIn,
  signOut,
  getTrialInfo,
  resetPassword,
  loginWithCustomToken,
  refreshCurrentUserFromCloud,
  subscribeToAuthState,
} from '../../modules/auth/auth.js';
import { verifyPaymentOnServer } from '../../modules/payment/payment.js';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [trial, setTrial] = useState(null);
  const [loading, setLoading] = useState(true);

  const applyUser = (u) => {
    setUser(u);
    setTrial(u ? getTrialInfo(u) : null);
  };

  const refreshTrial = async () => {
    const fresh = await refreshCurrentUserFromCloud();
    if (fresh) {
      applyUser(fresh);
    } else if (user) {
      setTrial(getTrialInfo(user));
    }
  };

  useEffect(() => {
    // Hydrate from authoritative Firebase Auth session rather than trusting localStorage alone.
    const unsubscribe = subscribeToAuthState((profile) => {
      applyUser(profile);
      setLoading(false);
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const login = async (credentials) => {
    const u = await signIn(credentials);
    applyUser(u);
    return u;
  };

  const loginWithToken = async (token) => {
    const u = await loginWithCustomToken(token);
    applyUser(u);
    return u;
  };

  const register = async (userData) => {
    const u = await signUp(userData);
    applyUser(u);
    return u;
  };

  const logout = async () => {
    await signOut();
    applyUser(null);
  };

  // Server-verified unlock ONLY: verifies Razorpay HMAC signature & payment capture
  // via /api/verify-payment, then refreshes user profile from Firestore.
  const payAndUnlock = async (checkoutResponse) => {
    const verification = await verifyPaymentOnServer(checkoutResponse);
    if (!verification?.success || !verification?.isPaid) {
      throw new Error(verification?.error || 'Payment verification failed.');
    }
    const freshUser = await refreshCurrentUserFromCloud();
    if (freshUser) {
      applyUser(freshUser);
    } else if (user) {
      applyUser({ ...user, isPaid: true, paymentId: verification.paymentId, paymentVerified: true });
    }
    return verification;
  };

  const sendPasswordReset = async (email) => {
    return resetPassword(email);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        trial,
        loading,
        login,
        loginWithToken,
        register,
        logout,
        payAndUnlock,
        refreshTrial,
        sendPasswordReset,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
