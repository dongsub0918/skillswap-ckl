import { signInWithEmailAndPassword } from 'firebase/auth';

import { auth } from './firebase';

/** Demo accounts are `{persona}@skillswap.demo`, created by `npm run seed`. Returns the uid. */
export async function signInAsPersona(persona: string): Promise<string> {
  const password = process.env.EXPO_PUBLIC_DEMO_PASSWORD;
  if (!password) throw new Error('EXPO_PUBLIC_DEMO_PASSWORD is not set in mobile/.env');
  if (auth.currentUser?.email === `${persona}@skillswap.demo`) return auth.currentUser.uid;
  const credential = await signInWithEmailAndPassword(auth, `${persona}@skillswap.demo`, password);
  return credential.user.uid;
}
