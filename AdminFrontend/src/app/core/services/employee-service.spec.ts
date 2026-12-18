import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment.development';
import { EmployeeService } from './employee-service';

describe('EmployeeService', () => {
  let service: EmployeeService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(EmployeeService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('creates an employee profile without login credentials', () => {
    const employee = {
      fullName: 'Alex Employee',
      email: 'alex@example.com',
      phone: '5551234567',
      department: 'IT',
      designation: 'Software Developer',
      salary: 75000
    };

    service.addEmployee(employee).subscribe();

    const request = httpTesting.expectOne(`${environment.apiUrl}/Employee`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(employee);
    expect(request.request.body).not.toHaveProperty('password');
    request.flush({ id: 21, ...employee, isActivated: false });
  });

  it('loads pending employee approval requests from the registration API', () => {
    service.getPendingRegistrations().subscribe();

    const request = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeRegistration/pending-requests`
    );
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('posts the assigned profile fields when approving a request', () => {
    const details = {
      department: 'IT',
      designation: 'Software Developer',
      salary: 75000
    };

    service.approveRegistration(12, details).subscribe();

    const request = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeRegistration/approve/12`
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(details);
    request.flush({});
  });

  it('posts a rejection request without registration data', () => {
    service.rejectRegistration(12).subscribe();

    const request = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeRegistration/reject/12`
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});
    request.flush({});
  });
});
