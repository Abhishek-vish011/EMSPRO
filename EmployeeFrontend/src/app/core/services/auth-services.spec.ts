import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment.development';
import { AuthServices } from './auth-services';

describe('AuthServices', () => {
  let service: AuthServices;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuthServices);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('submits the self-registration payload to the approval workflow', () => {
    const data = {
      fullName: 'Alex Employee',
      email: 'alex@example.com',
      phone: '5551234567',
      password: 'StrongPass1!',
      confirmPassword: 'StrongPass1!'
    };

    service.register(data).subscribe();

    const request = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeRegistration/register`
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(data);
    request.flush({});
  });

  it('sends the registered email to request an activation code', () => {
    service.requestActivationOtp('alex@example.com').subscribe();

    const request = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeActivation/verify-email`
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: 'alex@example.com' });
    request.flush({ message: 'Code sent' });
  });

  it('verifies the activation code and returns the activation token', () => {
    service.verifyActivationOtp('alex@example.com', '123456').subscribe();

    const request = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeActivation/verify-otp`
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: 'alex@example.com',
      otp: '123456'
    });
    request.flush({ activationToken: 'temporary-token' });
  });

  it('submits the activation token and matching password fields', () => {
    const data = {
      activationToken: 'temporary-token',
      password: 'StrongPass1!',
      confirmPassword: 'StrongPass1!'
    };

    service.activateAccount(data).subscribe();

    const request = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeActivation/activate-account`
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(data);
    request.flush({});
  });
});
