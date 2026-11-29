import { createAuthClient } from "better-auth/react";

import { API_URL } from "./config";

import {
  setSigningOut,
  forgetSession,
} from "./session-state";

export const authClient = createAuthClient({
  baseURL: API_URL,
});

export const {
  signIn,
  signUp,
  useSession,
} = authClient;

export async function signOut() {
  setSigningOut(true);

  try {
    const result = await authClient.signOut();

    if (result.error) {
      setSigningOut(false);
    } else {
      forgetSession();
    }

    return result;
  } catch (error) {
    setSigningOut(false);

    throw error;
  }
}