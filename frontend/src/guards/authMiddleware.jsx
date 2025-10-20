// src/router/middlewares/auth.js
import { redirect } from 'react-router';
import { setToken, getToken } from '../services/tokenStore';
import { refreshToken, clearToken } from '../api/auth';
import { backendClient } from '../api/backendClient';
// import { api } from '@/api/apiClientInstance';
// import { userContext } from '@/auth/routerContext';

export async function authMiddleware({ context }, next) {
  const token = getToken();
  if (!token){
    try {
      await refreshToken();
    }catch(e) {
      console.log({
        message:"No se pudo obtener un token",
        error: e
      })
      clearToken();
      throw redirect('/login')
    }
  }
  await next();
  console.log('Auth Middleware - After Next');
}
