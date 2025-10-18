import { backendClient } from "./backendClient";

export async function register({ email, password, confirmPassword, name }) {
  return backendClient.post('auth/register', { email, password, confirmPassword, name });
}

export async function verifyEmail(token) {
  return backendClient.get(`auth/verify/${token}`);
}

export async function login({ email, password }) {
  console.log({ email, password });
  // debugger;
  return backendClient.post('auth/login', { email, password });
}
