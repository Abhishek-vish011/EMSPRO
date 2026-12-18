
import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { authGuard } from './core/guards/auth-guard';


export const routes: Routes = [

  // Default Route
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // Public Routes
  {
    path: 'login',
    component: Login
  },
  {
    path: 'register',
    component: Register
  },
  {
    path: 'activate-account',
    loadComponent: () =>
      import('./features/auth/activate/activate')
        .then(m => m.Activate)
  },

  // Protected Employee Routes
  {
    path: '',
    canActivate: [authGuard],
    data: { role: 'employee' },
    loadComponent: () =>
      import('./shared/layouts/employee-layout/employee-layout')
        .then(m => m.EmployeeLayout),

    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboards-employee/dashboards-employee')
            .then(m => m.DashboardsEmployee)
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/employee-profile/employee-profile')
            .then(m => m.EmployeeProfile)
      },
      {
        path: 'tasks',
        loadComponent: () =>
          import('./features/employee-tasks/employee-tasks')
            .then(m => m.EmployeeTasks)
      },
      {
        path: 'attendance',
        loadComponent: () =>
          import('./features/employee-attendance/employee-attendance')
            .then(m => m.EmployeeAttendance)
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/employee-settings/employee-settings')
            .then(m => m.EmployeeSettings)
      },
    ]
  },

  // Invalid URL
  {
    path: '**',
    redirectTo: 'login'
  }
];
