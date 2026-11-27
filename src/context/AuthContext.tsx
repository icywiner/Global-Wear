import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth } from '@/integrations/firebase/client';
import { ensureProfile, getProfile } from '@/services/firestore/profiles';

const googleProvider = new GoogleAuthProvider();

function authErrorMessage(err: unknown, fallback: string): string {
  const code = err && typeof err === 'object' && 'code' in err ? String((err as { code: string }).code) : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Cerraste la ventana de Google antes de completar el acceso.';
    case 'auth/popup-blocked':
      return 'El navegador bloqueó la ventana de Google. Permití popups e intentá de nuevo.';
    case 'auth/account-exists-with-different-credential':
      return 'Ya existe una cuenta con ese email usando otro método de acceso.';
    case 'auth/unauthorized-domain':
      return 'Este dominio no está autorizado en Firebase Auth.';
    default:
      return err instanceof Error ? err.message : fallback;
  }
}

interface AuthState {
  user: User | null;
  idToken: string | null;
  displayName: string;
  isAdmin: boolean;
  loading: boolean;
  signUp: (email: string, password: string, name: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setLoading(true);

      if (!nextUser) {
        setIdToken(null);
        setDisplayName('');
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      try {
        const token = await nextUser.getIdToken();
        setIdToken(token);

        const profile = await ensureProfile(nextUser.uid, {
          displayName: nextUser.displayName || nextUser.email?.split('@')[0] || 'Usuario',
          email: nextUser.email,
        });

        setDisplayName(profile.displayName || nextUser.displayName || '');
        setIsAdmin(profile.role === 'admin');
      } catch {
        setDisplayName(nextUser.displayName || '');
        setIsAdmin(false);
        setIdToken(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, name: string) => {
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
      await ensureProfile(credential.user.uid, {
        displayName: name,
        email: credential.user.email,
      });
      return { error: null };
    } catch (err) {
      return { error: authErrorMessage(err, 'No se pudo registrar') };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { error: null };
    } catch (err) {
      return { error: authErrorMessage(err, 'No se pudo iniciar sesión') };
    }
  };

  const signInWithGoogle = async () => {
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      await ensureProfile(credential.user.uid, {
        displayName:
          credential.user.displayName || credential.user.email?.split('@')[0] || 'Usuario',
        email: credential.user.email,
      });
      return { error: null };
    } catch (err) {
      return { error: authErrorMessage(err, 'No se pudo iniciar sesión con Google') };
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{ user, idToken, displayName, isAdmin, loading, signUp, signIn, signInWithGoogle, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

/** Utilidad opcional para refrescar perfil admin tras cambios en Firestore. */
export async function refreshAdminFlag(userId: string): Promise<boolean> {
  const profile = await getProfile(userId);
  return profile?.role === 'admin';
}
