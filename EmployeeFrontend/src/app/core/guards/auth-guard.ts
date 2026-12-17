import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthServices } from '../services/auth-services';

export const authGuard: CanActivateFn = (route, state) => {

  const authService = inject(AuthServices);
  const router = inject(Router);

  const token = authService.getToken();
  const role = authService.getUser()?.role?.toLowerCase();

  const requiredRole = route.data['role'];

  if (
    token &&
    typeof requiredRole === 'string' &&
    role === requiredRole.toLowerCase()
  ) {
    return true;
  }

  return router.createUrlTree(['/login']);
};
