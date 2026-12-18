import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { environment } from '../../../../environments/environment.development';
import { Activate } from './activate';

describe('Activate', () => {
  let component: Activate;
  let fixture: ComponentFixture<Activate>;
  let httpTesting: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    sessionStorage.clear();
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [Activate],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Activate);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    httpTesting.verify();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('completes email verification, OTP verification, and password activation then redirects to login', async () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    // Step 1: Enter email and request OTP
    const emailInput = fixture.nativeElement.querySelector(
      '#activation-email'
    ) as HTMLInputElement;
    emailInput.value = 'alex@example.com';
    emailInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    const emailForm = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    emailForm.dispatchEvent(new Event('submit'));

    const verifyEmailReq = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeActivation/verify-email`
    );
    expect(verifyEmailReq.request.method).toBe('POST');
    expect(verifyEmailReq.request.body).toEqual({ email: 'alex@example.com' });
    verifyEmailReq.flush({
      message: 'OTP sent',
      resendAfterSeconds: 30,
      expiresInSeconds: 120
    });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.step()).toBe('otp');
    expect(fixture.nativeElement.textContent).toContain('2:00');
    expect(fixture.nativeElement.textContent).toContain('30 seconds');

    // Step 2: Enter OTP and verify
    const otpInput = fixture.nativeElement.querySelector(
      '#activation-otp'
    ) as HTMLInputElement;
    otpInput.value = '123456';
    otpInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    const otpForm = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    otpForm.dispatchEvent(new Event('submit'));

    const verifyOtpReq = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeActivation/verify-otp`
    );
    expect(verifyOtpReq.request.method).toBe('POST');
    expect(verifyOtpReq.request.body).toEqual({
      email: 'alex@example.com',
      otp: '123456'
    });
    verifyOtpReq.flush({ activationToken: 'ephemeral-token' });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.step()).toBe('password');
    expect(component.hasActivationToken()).toBe(true);
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.length).toBe(0);

    // Step 3: Enter matching password and activate
    const passwordInput = fixture.nativeElement.querySelector(
      '#activation-password'
    ) as HTMLInputElement;
    const confirmInput = fixture.nativeElement.querySelector(
      '#activation-confirm-password'
    ) as HTMLInputElement;

    passwordInput.value = 'StrongPass1!';
    passwordInput.dispatchEvent(new Event('input'));
    confirmInput.value = 'StrongPass1!';
    confirmInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    const passwordForm = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    passwordForm.dispatchEvent(new Event('submit'));

    const activateReq = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeActivation/activate-account`
    );
    expect(activateReq.request.method).toBe('POST');
    expect(activateReq.request.body).toEqual({
      activationToken: 'ephemeral-token',
      password: 'StrongPass1!',
      confirmPassword: 'StrongPass1!'
    });
    activateReq.flush({});
    fixture.detectChanges();

    expect(component.hasActivationToken()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  it('marks OTP as expired when countdown finishes and enables resend after cooldown', async () => {
    vi.useFakeTimers();

    const emailInput = fixture.nativeElement.querySelector(
      '#activation-email'
    ) as HTMLInputElement;
    emailInput.value = 'alex@example.com';
    emailInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const emailForm = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    emailForm.dispatchEvent(new Event('submit'));

    httpTesting
      .expectOne(`${environment.apiUrl}/EmployeeActivation/verify-email`)
      .flush({ resendAfterSeconds: 2, expiresInSeconds: 2 });
    fixture.detectChanges();

    expect(component.canResend()).toBe(false);
    expect(component.otpExpired()).toBe(false);

    vi.advanceTimersByTime(2000);
    fixture.detectChanges();

    expect(component.otpExpired()).toBe(true);
    expect(component.canResend()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('has expired');
  });
});
