// src/router/middlewares/auth.js
import { redirect } from 'react-router';
import { getToken } from '../services/tokenStore';
// import { api } from '@/api/apiClientInstance';
// import { userContext } from '@/auth/routerContext';

export async function authMiddleware({ context }, next) {
  const token = getToken();
  console.log('Auth Middleware - Token:', token);
  if (!token) throw redirect('/login');
  await next();
  console.log('Auth Middleware - After Next');
}
