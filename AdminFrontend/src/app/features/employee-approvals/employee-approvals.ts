import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { finalize } from 'rxjs';

import {
  EMPLOYEE_DEPARTMENTS,
  EMPLOYEE_DESIGNATIONS
} from '../../core/models/employee.model';
import {
  EmployeeRegistrationRequest,
  EmployeeService
} from '../../core/services/employee-service';
import { NotificationService } from '../../core/services/notification';
import { extractApiErrorMessage } from '../../core/utils/http-error.util';

@Component({
  selector: 'app-employee-approvals',
  imports: [FormsModule, DatePipe],
  templateUrl: './employee-approvals.html'
})
export class EmployeeApprovals implements OnInit {
  private employeeService = inject(EmployeeService);
  private notification = inject(NotificationService);

  readonly requests = signal<EmployeeRegistrationRequest[]>([]);
  readonly selectedRequest = signal<EmployeeRegistrationRequest | null>(null);
  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');
  readonly isDetailsOpen = signal(false);
  readonly isApprovalOpen = signal(false);

  approvalDetails = {
    department: '',
    designation: '',
    salary: null as number | null
  };

  readonly departments = EMPLOYEE_DEPARTMENTS;
  readonly designations = EMPLOYEE_DESIGNATIONS;

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.employeeService.getPendingRegistrations()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: requests => this.requests.set(Array.isArray(requests) ? requests : []),
        error: error => {
          const message = extractApiErrorMessage(error, 'Failed to load approval requests.');
          this.errorMessage.set(message);
          this.notification.error(message);
        }
      });
  }

  requestDate(request: EmployeeRegistrationRequest): string | null {
    return (
      request.requestDate ??
      request.requestedAt ??
      request.createdAt ??
      request.submittedAt ??
      null
    );
  }

  viewDetails(request: EmployeeRegistrationRequest): void {
    this.selectedRequest.set(request);
    this.isDetailsOpen.set(true);
    this.isApprovalOpen.set(false);
  }

  closeDialogs(): void {
    this.isDetailsOpen.set(false);
    this.isApprovalOpen.set(false);
    this.selectedRequest.set(null);
  }

  openApproval(request: EmployeeRegistrationRequest): void {
    this.selectedRequest.set(request);
    this.approvalDetails = {
      department: '',
      designation: '',
      salary: null
    };
    this.isDetailsOpen.set(false);
    this.isApprovalOpen.set(true);
  }

  approve(form: NgForm): void {
    const selected = this.selectedRequest();
    if (
      form.invalid ||
      this.isSubmitting() ||
      !selected ||
      this.approvalDetails.salary === null
    ) {
      return;
    }

    this.isSubmitting.set(true);
    const requestId = selected.id;

    this.employeeService.approveRegistration(requestId, {
      department: this.approvalDetails.department,
      designation: this.approvalDetails.designation,
      salary: Number(this.approvalDetails.salary)
    })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.notification.success('Employee registration approved.');
          this.closeDialogs();
          this.loadRequests();
        },
        error: error => {
          this.notification.error(
            extractApiErrorMessage(error, 'Failed to approve the registration.')
          );
        }
      });
  }

  reject(request: EmployeeRegistrationRequest): void {
    if (this.isSubmitting()) {
      return;
    }

    if (!window.confirm(`Reject the registration request for ${request.fullName}?`)) {
      return;
    }

    this.isSubmitting.set(true);
    this.employeeService.rejectRegistration(request.id)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.notification.success('Employee registration rejected.');
          this.loadRequests();
        },
        error: error => {
          this.notification.error(
            extractApiErrorMessage(error, 'Failed to reject the registration.')
          );
        }
      });
  }
}
