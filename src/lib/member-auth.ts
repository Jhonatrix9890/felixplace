import {
  getUser,
  handleAuthCallback,
  logout,
  oauthLogin,
  onAuthChange,
  type User,
} from '@netlify/identity';

type AuthListener = (user: User | null) => void;

let initialization: Promise<User | null> | null = null;
let currentUser: User | null = null;
let identityUnsubscribe: (() => void) | null = null;
let initializationError: Error | null = null;
const listeners = new Set<AuthListener>();

function notify(user: User | null) {
  currentUser = user;
  if (user) initializationError = null;
  listeners.forEach((listener) => listener(user));
}

export function initializeMemberAuth(): Promise<User | null> {
  if (!initialization) {
    initialization = (async () => {
      identityUnsubscribe = onAuthChange((_event, user) => notify(user));

      try {
        const callback = await handleAuthCallback();
        if (callback?.type === 'oauth' && !callback.user) {
          throw new Error('No se pudo confirmar el acceso con Google.');
        }
      } catch (error) {
        initializationError = error instanceof Error
          ? error
          : new Error('No se pudo completar el inicio de sesión.');
      }

      const user = await getUser();
      notify(user);
      return user;
    })();
  }

  return initialization;
}

export function getMemberAuthError(): Error | null {
  return initializationError;
}

export function subscribeMemberAuth(listener: AuthListener): () => void {
  listeners.add(listener);
  if (initialization) void initialization.then(() => listener(currentUser));
  return () => listeners.delete(listener);
}

export function loginMemberWithGoogle(): void {
  oauthLogin('google');
}

export async function logoutMember(): Promise<void> {
  await logout();
  notify(null);
}

export function disposeMemberAuth(): void {
  identityUnsubscribe?.();
  identityUnsubscribe = null;
  listeners.clear();
}
