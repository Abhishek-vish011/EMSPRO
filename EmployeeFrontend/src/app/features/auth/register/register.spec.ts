import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { environment } from '../../../../environments/environment.development';
import { Register } from './register';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate matching passwords and toggle each field independently', () => {
    fixture.detectChanges();

    const passwordInput = fixture.nativeElement.querySelector(
      'input[name="password"]'
    ) as HTMLInputElement;
    const confirmPasswordInput = fixture.nativeElement.querySelector(
      'input[name="confirmPassword"]'
    ) as HTMLInputElement;

    passwordInput.value = 'lowercase1!';
    passwordInput.dispatchEvent(new Event('input'));
    passwordInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Use at least one uppercase letter'
    );

    passwordInput.value = 'StrongPass1!';
    passwordInput.dispatchEvent(new Event('input'));
    confirmPasswordInput.value = 'DifferentPass1!';
    confirmPasswordInput.dispatchEvent(new Event('input'));
    confirmPasswordInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Passwords do not match.');

    const showPasswordButton = fixture.nativeElement.querySelector(
      'button[aria-label="Show password"]'
    ) as HTMLButtonElement;
    showPasswordButton.click();
    fixture.detectChanges();

    expect(passwordInput.type).toBe('text');
    expect(confirmPasswordInput.type).toBe('password');
    expect(passwordInput.value).toBe('StrongPass1!');

    const showConfirmPasswordButton = fixture.nativeElement.querySelector(
      'button[aria-label="Show confirm password"]'
    ) as HTMLButtonElement;
    showConfirmPasswordButton.click();
    fixture.detectChanges();

    expect(confirmPasswordInput.type).toBe('text');
    expect(confirmPasswordInput.value).toBe('DifferentPass1!');
  });

  it('submits self-registration and shows pending Admin approval notice without signing in', async () => {
    fixture.detectChanges();

    const fullNameInput = fixture.nativeElement.querySelector('input[name="fullName"]') as HTMLInputElement;
    const phoneInput = fixture.nativeElement.querySelector('input[name="phone"]') as HTMLInputElement;
    const emailInput = fixture.nativeElement.querySelector('input[name="email"]') as HTMLInputElement;
    const passwordInput = fixture.nativeElement.querySelector('input[name="password"]') as HTMLInputElement;
    const confirmInput = fixture.nativeElement.querySelector('input[name="confirmPassword"]') as HTMLInputElement;

    fullNameInput.value = 'Sam Taylor';
    fullNameInput.dispatchEvent(new Event('input'));
    phoneInput.value = '9876543210';
    phoneInput.dispatchEvent(new Event('input'));
    emailInput.value = 'sam@example.com';
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'StrongPass1!';
    passwordInput.dispatchEvent(new Event('input'));
    confirmInput.value = 'StrongPass1!';
    confirmInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));

    const req = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeRegistration/register`
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      fullName: 'Sam Taylor',
      email: 'sam@example.com',
      phone: '9876543210',
      password: 'StrongPass1!',
      confirmPassword: 'StrongPass1!'
    });
    req.flush({ message: 'Waiting for Admin approval.' });
    fixture.detectChanges();

    expect(component.submitted()).toBe(true);
    expect(sessionStorage.getItem('token')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Registration Pending Approval');
  });
});
