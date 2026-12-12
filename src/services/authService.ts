import { User } from '../types';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
} from 'firebase/auth';

import { auth } from '../firebase';

const STORAGE_KEY = 'airspace_ai_user_session';

// ======================================================
// FIREBASE USER → APP USER
// ======================================================

function convertFirebaseUser(firebaseUser: any): User {
  return {
    id: firebaseUser.uid,

    name:
      firebaseUser.displayName ||
      firebaseUser.email?.split('@')[0] ||
      'Interior Explorer',

    email: firebaseUser.email || '',

    avatarUrl: firebaseUser.photoURL || undefined,

    memberSince: new Date().toLocaleString('en-US', {
      month: 'long',
      year: 'numeric',
    }),

    authToken: undefined,
  };
}

// ======================================================
// AUTH SERVICE
// ======================================================

export const authService = {
  // ====================================================
  // REGISTER WITH EMAIL + PASSWORD
  // ====================================================

  async signUp(
    name: string,
    email: string,
    password: string
  ): Promise<User> {
    if (!name || name.trim().length < 2) {
      throw new Error('Please provide your full name.');
    }

    if (!email || !email.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }

    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    try {
      const result =
        await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      // Save user's name in Firebase
      await updateProfile(result.user, {
        displayName: name.trim(),
      });

      // Get Firebase ID token
      const token =
        await result.user.getIdToken(true);

      // Convert Firebase user to app user
      const user =
        convertFirebaseUser(result.user);

      // Save token
      user.authToken = token;

      // Save session locally
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(user)
      );

      return user;

    } catch (error: any) {
      console.error(
        'Firebase signup error:',
        error
      );

      if (
        error.code ===
        'auth/email-already-in-use'
      ) {
        throw new Error(
          'This email is already registered.'
        );
      }

      if (
        error.code ===
        'auth/invalid-email'
      ) {
        throw new Error(
          'Invalid email address.'
        );
      }

      if (
        error.code ===
        'auth/weak-password'
      ) {
        throw new Error(
          'Password is too weak.'
        );
      }

      throw new Error(
        error.message ||
        'Account creation failed.'
      );
    }
  },

  // ====================================================
  // LOGIN WITH EMAIL + PASSWORD
  // ====================================================

  async login(
    email: string,
    password: string
  ): Promise<User> {
    if (!email || !email.includes('@')) {
      throw new Error(
        'Please enter a valid email address.'
      );
    }

    if (!password || password.length < 6) {
      throw new Error(
        'Password must be at least 6 characters.'
      );
    }

    try {
      const result =
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      // Force refresh Firebase ID token
      const token =
        await result.user.getIdToken(true);

      // Convert Firebase user
      const user =
        convertFirebaseUser(result.user);

      // Save token
      user.authToken = token;

      // Save session
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(user)
      );

      return user;

    } catch (error: any) {
      console.error(
        'Firebase login error:',
        error
      );

      if (
        error.code ===
          'auth/invalid-credential' ||
        error.code ===
          'auth/wrong-password' ||
        error.code ===
          'auth/user-not-found'
      ) {
        throw new Error(
          'Invalid email or password.'
        );
      }

      if (
        error.code ===
        'auth/too-many-requests'
      ) {
        throw new Error(
          'Too many login attempts. Please try again later.'
        );
      }

      throw new Error(
        error.message ||
        'Login failed.'
      );
    }
  },

  // ====================================================
  // GOOGLE LOGIN
  // ====================================================

  async loginWithGoogle(): Promise<User> {
    try {
      const provider =
        new GoogleAuthProvider();

      provider.setCustomParameters({
        prompt: 'select_account',
      });

      const result =
        await signInWithPopup(
          auth,
          provider
        );

      // Force refresh Firebase ID token
      const token =
        await result.user.getIdToken(true);

      // Convert Firebase user
      const user =
        convertFirebaseUser(result.user);

      // Save token
      user.authToken = token;

      // Save session
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(user)
      );

      return user;

    } catch (error: any) {
      console.error(
        'Firebase Google login error:',
        error
      );

      if (
        error.code ===
        'auth/popup-closed-by-user'
      ) {
        throw new Error(
          'Google sign-in was cancelled.'
        );
      }

      if (
        error.code ===
        'auth/popup-blocked'
      ) {
        throw new Error(
          'Google sign-in popup was blocked. Please allow popups and try again.'
        );
      }

      if (
        error.code ===
        'auth/account-exists-with-different-credential'
      ) {
        throw new Error(
          'An account already exists with this email using a different sign-in method.'
        );
      }

      throw new Error(
        error.message ||
        'Google login failed.'
      );
    }
  },

  // ====================================================
  // FORGOT PASSWORD
  // ====================================================

  async resetPassword(
    email: string
  ): Promise<void> {
    if (!email || !email.includes('@')) {
      throw new Error(
        'Please enter a valid email address.'
      );
    }

    try {
      await sendPasswordResetEmail(
        auth,
        email.trim()
      );

    } catch (error: any) {
      console.error(
        'Firebase password reset error:',
        error
      );

      if (
        error.code ===
        'auth/user-not-found'
      ) {
        throw new Error(
          'No account found with this email.'
        );
      }

      if (
        error.code ===
        'auth/invalid-email'
      ) {
        throw new Error(
          'Invalid email address.'
        );
      }

      throw new Error(
        error.message ||
        'Unable to send password reset email.'
      );
    }
  },

  // ====================================================
  // GET CURRENT USER
  // ====================================================

  getCurrentUser(): User | null {
    try {
      const data =
        localStorage.getItem(
          STORAGE_KEY
        );

      if (!data) {
        return null;
      }

      return JSON.parse(data) as User;

    } catch (error) {
      console.error(
        'Failed to read current user:',
        error
      );

      return null;
    }
  },

  // ====================================================
  // GET FIREBASE ID TOKEN
  // ====================================================

  async getAuthToken(): Promise<string | null> {
    try {
      const firebaseUser =
        auth.currentUser;

      if (!firebaseUser) {
        return null;
      }

      // Force refresh token
      const token =
        await firebaseUser.getIdToken(true);

      return token;

    } catch (error) {
      console.error(
        'Failed to get Firebase ID token:',
        error
      );

      return null;
    }
  },

  // ====================================================
  // GET AUTH HEADERS
  // ====================================================

  async getAuthHeaders(): Promise<
    Record<string, string>
  > {
    try {
      /*
       * Firebase auth state can take a moment to
       * restore after page refresh.
       *
       * So first check auth.currentUser.
       * If it is null, wait for Firebase to restore
       * the authentication state.
       */

      let firebaseUser =
        auth.currentUser;

      if (!firebaseUser) {
        await new Promise<void>((resolve) => {
          let resolved = false;

          const unsubscribe =
            auth.onAuthStateChanged((user) => {
              firebaseUser = user;

              if (!resolved) {
                resolved = true;
                unsubscribe();
                resolve();
              }
            });

          /*
           * Safety timeout.
           * Prevents the request from hanging forever.
           */
          setTimeout(() => {
            if (!resolved) {
              resolved = true;
              unsubscribe();
              resolve();
            }
          }, 5000);
        });
      }

      // Still no Firebase user
      if (!firebaseUser) {
        throw new Error(
          'Please sign in to continue.'
        );
      }

      /*
       * Get a fresh Firebase ID token.
       * Firebase automatically refreshes expired tokens.
       */
      const token =
        await firebaseUser.getIdToken(true);

      if (!token) {
        throw new Error(
          'Unable to get Firebase authentication token.'
        );
      }

      /*
       * This Authorization header is required by
       * the backend /api/addresses endpoint.
       */
      return {
        'Content-Type':
          'application/json',

        Authorization:
          `Bearer ${token}`,
      };

    } catch (error) {
      console.error(
        '[AuthService] Failed to get auth headers:',
        error
      );

      throw error;
    }
  },

  // ====================================================
  // LOGOUT
  // ====================================================

  async logout(): Promise<void> {
    try {
      await signOut(auth);

    } catch (error) {
      console.error(
        'Firebase logout error:',
        error
      );
    }

    // Remove local session
    localStorage.removeItem(
      STORAGE_KEY
    );
  },
};