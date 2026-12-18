
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { ActivatedRoute, RouterLink } from '@angular/router';

import { EmployeeService } from '../../../core/services/employee-service';
import { Employee, getEmployeeActivationStatus } from '../../../core/models/employee.model';
import { extractApiErrorMessage } from '../../../core/utils/http-error.util';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-employee-details',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './employee-details.html',
  styleUrl: './employee-details.css',
})
export class EmployeeDetails implements OnInit {

  // Inject services required for fetching employee details
  private employeeService = inject(EmployeeService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  // Stores the selected employee information
  employee: Employee | null = null;

  // Controls loading and error states
  isLoading = false;
  errorMessage = '';

  get activationStatus(): string {
    return getEmployeeActivationStatus(this.employee);
  }

  // Fetch employee details when component initializes
  ngOnInit(): void {

    // Get employee ID from the URL
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.loadEmployee(Number(id));
    } else {
      this.errorMessage = 'Invalid employee ID.';
    }
  }

  // Fetch a single employee using their ID
  loadEmployee(id: number): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.employeeService.getEmployeeById(id).subscribe({

      // Store the employee details after successful API response
      next: (response) => {

        this.employee = response;
        this.isLoading = false;

        console.log('Employee Details:', this.employee);

        this.cdr.detectChanges();
      },

      // Handle API errors
      error: (error) => {

        console.error('Employee Details Error:', error);

        this.errorMessage = extractApiErrorMessage(error, 'Failed to load employee details.');

        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });
  }
}
