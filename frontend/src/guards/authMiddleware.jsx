// src/router/middlewares/auth.js
import { redirect } from 'react-router';
import { setToken, getToken } from '../services/tokenStore';
import { backendClient } from '../api/backendClient';
// import { api } from '@/api/apiClientInstance';
// import { userContext } from '@/auth/routerContext';

export async function authMiddleware({ context }, next) {
  const token = getToken();
  if (!token){
    try {
      const res = await backendClient.post('auth/refresh');
      console.log({res})
      if(!res?.access_token) {
        throw new Error("No se obtuvo access token");
      }
      setToken(res.access_token);
      // backendClient.setGlobalHeader('Authorization', `Bearer ${res.accessToken}`);
    }catch(e) {
      console.log({
        message:"No se pudo obtener un tocken",
        e
      })
      throw redirect('/login')
    }
  }
  await next();
  console.log('Auth Middleware - After Next');
}
