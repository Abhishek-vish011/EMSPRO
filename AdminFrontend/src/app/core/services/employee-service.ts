
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { Employee } from '../models/employee.model';
import { environment } from '../../../environments/environment.development';

import { Observable } from 'rxjs';

export interface EmployeeRegistrationRequest {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  requestDate?: string;
  requestedAt?: string;
  createdAt?: string;
  submittedAt?: string;
  status?: string;
}

export interface EmployeeApprovalDetails {
  department: string;
  designation: string;
  salary: number;
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  // Inject HttpClient
  private http = inject(HttpClient);

  // Employee API base URL
  private apiUrl = `${environment.apiUrl}/Employee`;

  // Fetch all employees
  getAllEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl);
  }

  // Add a new employee
  addEmployee(employee: Omit<Employee, 'id'>): Observable<Employee> {
    return this.http.post<Employee>(this.apiUrl, employee);
  }

  // Fetch employee by ID
getEmployeeById(id: number): Observable<Employee> {
  return this.http.get<Employee>(`${this.apiUrl}/${id}`);
}

// Update existing employee
updateEmployee(
  id: number,
  employee: Omit<Employee, 'id'>
): Observable<Employee> {
  return this.http.put<Employee>(`${this.apiUrl}/${id}`, employee);
}

deleteEmployee(id: number): Observable<void> {
  return this.http.delete<void>(`${this.apiUrl}/${id}`);
}

  getPendingRegistrations(): Observable<EmployeeRegistrationRequest[]> {
    return this.http.get<EmployeeRegistrationRequest[]>(
      `${environment.apiUrl}/EmployeeRegistration/pending-requests`
    );
  }

  approveRegistration(
    id: number,
    details: EmployeeApprovalDetails
  ): Observable<unknown> {
    return this.http.post(
      `${environment.apiUrl}/EmployeeRegistration/approve/${id}`,
      details
    );
  }

  rejectRegistration(id: number): Observable<unknown> {
    return this.http.post(
      `${environment.apiUrl}/EmployeeRegistration/reject/${id}`,
      {}
    );
  }

}
