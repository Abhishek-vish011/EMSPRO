
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { finalize } from 'rxjs';
import { Router, RouterLink } from '@angular/router';

import { EmployeeService } from '../../../core/services/employee-service';
import { Employee, getEmployeeActivationStatus } from '../../../core/models/employee.model';
import { NotificationService } from '../../../core/services/notification';
import { extractApiErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-employee-list',
  imports: [RouterLink],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeList implements OnInit {

  private router = inject(Router);

  // Inject required services
  private employeeService = inject(EmployeeService);
  private notification = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);

  // Employee data
  employees: Employee[] = [];

  // Loading and error states
  isLoading: boolean = false;
  errorMessage: string = '';

  // Initialize component
  ngOnInit(): void {
    this.loadEmployee();
  }

  // Fetch all employees
  loadEmployee(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.employeeService.getAllEmployees()
      .pipe(

        finalize(() => {

          this.isLoading = false;

          console.log('API Request Completed');
          console.log('Loading Status:', this.isLoading);
          console.log('Employee Count:', this.employees.length);

          this.cdr.detectChanges();

        })

      )
      .subscribe({

        next: (response) => {

          console.log('API Response:', response);

          this.employees = response;

          console.log('Employees Array:', this.employees);

          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error('Employee API Error:', error);

          this.errorMessage = extractApiErrorMessage(error, 'Failed to load employees');

          // Show error notification
          this.notification.error(this.errorMessage);

        }

      });
  }

  // Delete employee
  deleteEmployee(id: number): void {

    const confirmed = confirm(
      'Are you sure you want to delete this employee?'
    );

    if (!confirmed) {
      return;
    }

    this.employeeService.deleteEmployee(id).subscribe({

      next: () => {

        console.log('Employee deleted successfully:', id);

        // Remove deleted employee from local array
        this.employees = this.employees.filter(
          employee => employee.id !== id
        );

        // Show success notification
        this.notification.success('Employee deleted successfully!');

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error('Delete Employee Error:', error);

        this.errorMessage = extractApiErrorMessage(error, 'Failed to delete employee.');

        // Show error notification
        this.notification.error(this.errorMessage);

        this.cdr.detectChanges();

      }

    });
  }

  // Navigate to employee details
  viewEmployee(id: number): void {
    this.router.navigate(['/employees/details', id]);
  }

  getActivationStatus(employee: Employee): string {
    return getEmployeeActivationStatus(employee);
  }
}
