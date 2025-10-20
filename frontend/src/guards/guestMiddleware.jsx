// src/router/middlewares/auth.js
import { redirect } from 'react-router';
// import useAuthToken from '../hooks/useAuthToken'; // tu store en memoria
// import { userContext } from '@/auth/routerContext';

export async function guestMiddleware({ context }, next) {


  return next();
}
