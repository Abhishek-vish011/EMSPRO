
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import {
  EMPLOYEE_DEPARTMENTS,
  EMPLOYEE_DESIGNATIONS
} from '../../../core/models/employee.model';
import { EmployeeService } from '../../../core/services/employee-service';
import { NotificationService } from '../../../core/services/notification';
import { extractApiErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-employee-form',
  imports: [FormsModule],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css',
})
export class EmployeeForm implements OnInit {

  // Inject required services
  private employeeService = inject(EmployeeService);
  private notification = inject(NotificationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  // Edit mode properties
  isEditMode = false;
  employeeId: number | null = null;

  // Employee form model
  employee = {
    fullName: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    salary: null as number | null
  };

  // Dropdown options
  departments = EMPLOYEE_DEPARTMENTS;

  designations = EMPLOYEE_DESIGNATIONS;

  // Form status
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  // Load employee details
  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {

      this.isEditMode = true;
      this.employeeId = Number(id);

      this.employeeService.getEmployeeById(this.employeeId).subscribe({

        next: (response) => {

          this.employee = {
            fullName: response.fullName,
            email: response.email,
            phone: response.phone,
            department: response.department,
            designation: response.designation,
            salary: response.salary
          };

          this.cdr.detectChanges();

          console.log('Employee Data Loaded:', this.employee);
        },

        error: (error) => {

          console.error('Employee Fetch Error:', error);

          this.errorMessage = 'Failed to load employee details.';

          this.notification.error(this.errorMessage);

          this.cdr.detectChanges();
        }

      });
    }
  }

  // Submit employee data
  onSubmit(): void {

    if (this.isSubmitting || this.employee.salary === null) {
      return;
    }

    this.isSubmitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    const employeeData = {
      fullName: this.employee.fullName.trim(),
      email: this.employee.email.trim(),
      phone: this.employee.phone.trim(),
      department: this.employee.department,
      designation: this.employee.designation,
      salary: Number(this.employee.salary)
    };

    // Update existing employee
    if (this.isEditMode && this.employeeId !== null) {

      this.employeeService.updateEmployee(
        this.employeeId,
        employeeData
      ).subscribe({

        next: (response) => {

          console.log('Employee Updated:', response);

          this.successMessage = 'Employee updated successfully!';

          this.notification.success(this.successMessage);

          this.isSubmitting = false;

          this.cdr.detectChanges();

          setTimeout(() => {
            this.router.navigate(['/employees']);
          }, 1000);

        },

        error: (error) => {

          console.error('Update Employee Error:', error);

          this.errorMessage = extractApiErrorMessage(error, 'Failed to update employee.');

          this.notification.error(this.errorMessage);

          this.isSubmitting = false;

          this.cdr.detectChanges();
        }

      });

    }

    // Create new employee
    else {

      this.employeeService.addEmployee(employeeData).subscribe({

        next: (response) => {

          console.log('Employee Created:', response);

          this.successMessage = 'Employee added successfully!';

          this.notification.success(this.successMessage);

          this.isSubmitting = false;

          this.cdr.detectChanges();

          setTimeout(() => {
            this.router.navigate(['/employees']);
          }, 1000);

        },

        error: (error) => {

          console.error('Add Employee Error:', error);

          this.errorMessage = extractApiErrorMessage(error, 'Failed to add employee.');

          this.notification.error(this.errorMessage);

          this.isSubmitting = false;

          this.cdr.detectChanges();
        }

      });

    }
  }
}
