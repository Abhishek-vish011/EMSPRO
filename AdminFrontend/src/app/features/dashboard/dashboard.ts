
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { Router, RouterLink } from '@angular/router';

import { AuthServices } from '../../core/services/auth-services';
import { EmployeeService } from '../../core/services/employee-service';
import { Employee, getEmployeeActivationStatus } from '../../core/models/employee.model';

@Component({
  imports: [RouterLink],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {

  // Inject required services
  private authService = inject(AuthServices);
  private employeeService = inject(EmployeeService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  // Store employee records received from backend
  employees: Employee[] = [];

  // Dashboard statistics
  totalEmployees = 0;
  totalDepartments = 0;
  activatedEmployees = 0;
  pendingActivationEmployees = 0;

  // Stores employee count for each department
  departmentStats: { name: string; count: number }[] = [];

  // Loading and error states
  isLoading = false;
  errorMessage = '';

  // Execute when dashboard component initializes
  ngOnInit(): void {
    this.loadDashboardData();
  }

  // Fetch employee data from backend API
  loadDashboardData(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.employeeService.getAllEmployees().subscribe({

      // Handle successful API response
      next: (response) => {

        // Store employee records
        this.employees = response;

        // Calculate total employees
        this.totalEmployees = this.employees.length;
        this.activatedEmployees = this.employees.filter(
          employee => getEmployeeActivationStatus(employee) === 'Activated'
        ).length;
        this.pendingActivationEmployees = this.employees.filter(
          employee => getEmployeeActivationStatus(employee) === 'Pending Activation'
        ).length;

        // Get unique department names
        const uniqueDepartments = new Set(
          this.employees
            .map(employee => employee.department?.trim().toLowerCase())
            .filter(department => department)
        );

        // Calculate total departments
        this.totalDepartments = uniqueDepartments.size;

        // Create a Map to store department-wise employee count
        const departmentMap = new Map<string, number>();

        this.employees.forEach(employee => {

          const department = employee.department?.trim();

          if (department) {

            // Normalize department name to avoid case variations
            const departmentName = department.toLowerCase();

            // Increase employee count for the department
            departmentMap.set(
              departmentName,
              (departmentMap.get(departmentName) || 0) + 1
            );

          }

        });

        // Convert Map into an array for displaying in HTML
        this.departmentStats = Array.from(
          departmentMap,
          ([name, count]) => ({
            name: name.toUpperCase(),
            count
          })
        );

        // Update loading state
        this.isLoading = false;

        // Debugging information
        console.log('Dashboard Employees:', this.employees);
        console.log('Total Employees:', this.totalEmployees);
        console.log('Total Departments:', this.totalDepartments);
        console.log('Department Statistics:', this.departmentStats);

        // Update dashboard UI
        this.cdr.detectChanges();
      },

      // Handle API errors
      error: (error) => {

        console.error('Dashboard API Error:', error);

        this.errorMessage =
          error.error?.message || 'Failed to load dashboard data.';

        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });
  }

  // Logout user and redirect to login page
  logout(): void {

    this.authService.logOut();

    alert('Logged Out Successfully!');

    this.router.navigate(['/login']);
  }
}
