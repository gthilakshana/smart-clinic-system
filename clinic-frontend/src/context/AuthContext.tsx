import { createContext, useContext, useState, type ReactNode } from 'react';
import { mockUsers } from '../data/mockUsers';
import type { NotificationPreferences, Role, User } from '../types/clinic';
import { getInitials } from '../utils/formatters';

export interface RegisterPatientInput {
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  password: string;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  bloodGroup?: string;
  allergies?: string;
  emergencyContact?: string;
  twoFactorEnabled?: boolean;
  notificationPrefs?: NotificationPreferences;
}

interface AuthContextValue {
  currentUser: User | null;
  users: User[];
  isAuthenticated: boolean;
  login: (email: string, password: string) => { success: boolean; error?: string; user?: User };
  loginAsDemoRole: (role: Role) => User;
  registerPatient: (input: RegisterPatientInput) => { success: boolean; error?: string; user?: User };
  registerDoctorUser: (name: string, email: string, doctorId: string) => void;
  updateProfile: (input: UpdateProfileInput) => User | null;
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => { success: boolean; error?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const login = (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password.trim()) {
      return { success: false, error: 'Please enter both email and password.' };
    }

    const found = users.find((user) => user.email.toLowerCase() === normalizedEmail);
    if (!found) {
      return {
        success: false,
        error: 'No account found with that email. Try one of the quick demo-role buttons below.',
      };
    }

    setCurrentUser(found);
    return { success: true, user: found };
  };

  const loginAsDemoRole = (role: Role): User => {
    const demoUser =
      users.find((user) => user.role === role) ??
      mockUsers.find((user) => user.role === role) ??
      mockUsers[0];
    setCurrentUser(demoUser);
    return demoUser;
  };

  const registerPatient = (input: RegisterPatientInput) => {
    const normalizedEmail = input.email.trim().toLowerCase();
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const newPatient: User = {
      id: `usr-pat-${Date.now()}`,
      name: input.name.trim(),
      email: normalizedEmail,
      role: 'PATIENT',
      phone: input.phone.trim(),
      age: input.age,
      gender: input.gender,
      bloodGroup: 'Not set',
      allergies: 'None Reported',
      twoFactorEnabled: false,
      notificationPrefs: {
        appointmentRemindersEmail: true,
        appointmentRemindersSms: true,
        clinicalOrAuditAlerts: true,
      },
      avatarInitials: getInitials(input.name),
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [newPatient, ...prev]);
    setCurrentUser(newPatient);
    return { success: true, user: newPatient };
  };

  const registerDoctorUser = (name: string, email: string, doctorId: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    setUsers((prev) => {
      if (prev.some((u) => u.email.toLowerCase() === normalizedEmail)) return prev;
      const newDocUser: User = {
        id: `usr-doc-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        role: 'DOCTOR',
        doctorId,
        twoFactorEnabled: false,
        notificationPrefs: {
          appointmentRemindersEmail: true,
          appointmentRemindersSms: true,
          clinicalOrAuditAlerts: true,
        },
        avatarInitials: getInitials(name),
        createdAt: new Date().toISOString(),
      };
      return [...prev, newDocUser];
    });
  };

  const updateProfile = (input: UpdateProfileInput): User | null => {
    if (!currentUser) return null;

    const updatedName = input.name !== undefined ? input.name.trim() || currentUser.name : currentUser.name;
    const updatedUser: User = {
      ...currentUser,
      ...input,
      name: updatedName,
      avatarInitials: getInitials(updatedName),
    };

    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    return updatedUser;
  };

  const changePassword = (currentPassword: string, newPassword: string) => {
    if (!currentPassword.trim()) {
      return { success: false, error: 'Please enter your current password.' };
    }
    if (newPassword.trim().length < 8) {
      return { success: false, error: 'New password must be at least 8 characters long.' };
    }
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        isAuthenticated: currentUser !== null,
        login,
        loginAsDemoRole,
        registerPatient,
        registerDoctorUser,
        updateProfile,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
