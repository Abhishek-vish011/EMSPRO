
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

  // Protected Routes with Common Layout
  {
    path: '',
    canActivate: [authGuard],
    data: { role: 'admin' },
    loadComponent: () =>
      import('./shared/layouts/main-layout/main-layout')
        .then(m => m.MainLayout),

    children: [

      // Dashboard
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard')
            .then(m => m.Dashboard)
      },

      // Employee List
      {
        path: 'employees',
        loadComponent: () =>
          import('./features/employees/employee-list/employee-list')
            .then(m => m.EmployeeList)
      },

      // Add Employee
      {
        path: 'employees/add',
        loadComponent: () =>
          import('./features/employees/employee-form/employee-form')
            .then(m => m.EmployeeForm)
      },

      // Edit Employee
      {
        path: 'employees/edit/:id',
        loadComponent: () =>
          import('./features/employees/employee-form/employee-form')
            .then(m => m.EmployeeForm)
      },

      // Employee Details
      {
        path: 'employees/details/:id',
        loadComponent: () =>
          import('./features/employees/employee-details/employee-details')
            .then(m => m.EmployeeDetails)
      },
      {
        path: 'employee-approvals',
        loadComponent: () =>
          import('./features/employee-approvals/employee-approvals')
            .then(m => m.EmployeeApprovals)
      }
    ]
  },

  // Invalid URL
  {
    path: '**',
    redirectTo: 'login'
  }
];
