
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';

import { AuthServices, EmployeeProfile } from '../../core/services/auth-services';

@Component({
  selector: 'app-dashboards-employee',
  imports: [],
  templateUrl: './dashboards-employee.html',
  styleUrl: './dashboards-employee.css',
})
export class DashboardsEmployee implements OnInit {

  private authService = inject(AuthServices);
  private cdr = inject(ChangeDetectorRef);

  // Store logged-in employee profile
  employee: EmployeeProfile | null = null;

  // Loading state
  isLoading = false;

  // Error message
  errorMessage = '';

  // Load employee profile when dashboard initializes
  ngOnInit(): void {
    this.loadEmployeeProfile();
  }

  // Fetch employee details from backend API
  loadEmployeeProfile(): void {

    console.log('Loading employee profile started');

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.getMyProfile().subscribe({

      // API success response
      next: (response: EmployeeProfile) => {

        console.log('API Response:', response);

        this.employee = response;
        this.isLoading = false;

        this.cdr.detectChanges();

        console.log('Employee Assigned:', this.employee);
        console.log('Loading State:', this.isLoading);
      },

      // API error response
      error: (error) => {

        console.error('Employee Profile API Error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load employee profile.';

        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });
  }
}
