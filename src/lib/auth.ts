export type OAuthProvider = "google" | "github" | "apple";

export interface AuthCredentials {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

export interface SignUpCredentials {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthResult {
  ok: boolean;
  message?: string;
}

export interface AuthAdapter {
  signIn: (credentials: AuthCredentials) => Promise<AuthResult>;
  signUp: (credentials: SignUpCredentials) => Promise<AuthResult>;
  signInWithProvider: (provider: OAuthProvider) => Promise<AuthResult>;
  requestPasswordReset: (identifier: string) => Promise<AuthResult>;
}

export const OAUTH_PROVIDERS: { id: OAuthProvider; label: string }[] = [
  { id: "google", label: "Google" },
  { id: "github", label: "GitHub" },
  { id: "apple", label: "Apple" },
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Default demo adapter so the UI works out of the box with zero backend.
 *
 * To connect a real backend (NextAuth / Auth.js, Supabase, Firebase, or REST API):
 * replace `authAdapter` below with your own implementation of `AuthAdapter`.
 *
 * Example (NextAuth / Auth.js):
 *   import { signIn as nextAuthSignIn } from "next-auth/react";
 *   signInWithProvider: async (provider) => {
 *     await nextAuthSignIn(provider, { callbackUrl: "/dashboard" });
 *     return { ok: true };
 *   }
 *
 * Example (Supabase):
 *   signInWithProvider: async (provider) => {
 *     const { error } = await supabase.auth.signInWithOAuth({ provider });
 *     return error ? { ok: false, message: error.message } : { ok: true };
 *   }
 */
export const authAdapter: AuthAdapter = {
  async signIn({ identifier }) {
    await sleep(950);
    return { ok: true, message: `Welcome back, ${identifier}! Your workspace is ready.` };
  },

  async signUp({ fullName }) {
    await sleep(950);
    return { ok: true, message: `Welcome, ${fullName}! Your account is ready.` };
  },

  async signInWithProvider(provider) {
    await sleep(450);
    const name = provider.charAt(0).toUpperCase() + provider.slice(1);
    return {
      ok: true,
      message: `Demo mode: ${name} OAuth connected. Configure src/lib/auth.ts to redirect.`,
    };
  },

  async requestPasswordReset(identifier) {
    await sleep(300);
    return {
      ok: true,
      message: identifier
        ? `Demo mode: Reset link would be sent to ${identifier}.`
        : "Demo mode: Password reset link would be sent to your email.",
    };
  },
};

export function getPasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
} {
  if (!password) return { score: 0, label: "" };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  const clamped = Math.min(4, Math.max(1, score)) as 1 | 2 | 3 | 4;
  const labels: Record<1 | 2 | 3 | 4, string> = {
    1: "Weak",
    2: "Fair",
    3: "Good",
    4: "Strong",
  };
  return { score: clamped, label: labels[clamped] };
}
