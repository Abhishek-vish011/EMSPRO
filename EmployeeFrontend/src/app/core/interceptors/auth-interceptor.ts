import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthServices } from '../services/auth-services';


export const authInterceptor: HttpInterceptorFn = (req, next) => {

  // Inject AuthService to access the stored JWT token
  const authService = inject(AuthServices);

  // Get JWT token from sessionStorage
  const token = authService.getToken();

  // Attach token only when it exists
  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(authReq);
  }

  return next(req);
};