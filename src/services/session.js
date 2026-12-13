import { reactive } from 'vue';
import { api, tokenStorage } from './api';

export const session = reactive({ user: null });
let restoring;

export function signOut() {
  tokenStorage.clear();
  session.user = null;
}

function accept(user) {
  if (!user.isAdmin) {
    signOut();
    throw new Error('This account is not an administrator.');
  }
  session.user = user;
}

/** Loads the signed-in admin once per page load. The API checks admin rights on every request. */
export function restore() {
  restoring ??= (async () => {
    if (!tokenStorage.get()) return;
    try {
      accept((await api.me()).user);
    } catch {
      restoring = undefined;
    }
  })();
  return restoring;
}

export async function signIn(request) {
  const { token, user } = await request;
  tokenStorage.set(token);
  accept(user);
}
