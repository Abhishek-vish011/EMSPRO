import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import {
  ActivationEmailResponse,
  AuthServices
} from '../../../core/services/auth-services';
import { NotificationService } from '../../../core/services/notification';
import { extractApiErrorMessage } from '../../../core/utils/http-error.util';

type ActivationStep = 'email' | 'otp' | 'password';

@Component({
  selector: 'app-activate',
  imports: [FormsModule, RouterLink],
  templateUrl: './activate.html'
})
export class Activate implements OnDestroy {
  private authService = inject(AuthServices);
  private notification = inject(NotificationService);
  private router = inject(Router);

  readonly step = signal<ActivationStep>('email');
  email = '';
  otp = '';
  password = '';
  confirmPassword = '';

  // Keep the temporary activation token strictly in component memory only while needed.
  private activationToken: string | null = null;
  readonly hasActivationToken = signal(false);

  showPassword = false;
  showConfirmPassword = false;
  readonly isSubmitting = signal(false);
  readonly statusMessage = signal('');
  readonly errorMessage = signal('');
  readonly resendCooldownSeconds = signal(0);
  readonly otpExpirySeconds = signal<number | null>(null);
  readonly otpExpired = signal(false);
  readonly tokenExpiredOrInvalid = signal(false);

  readonly canResend = computed(
    () => this.resendCooldownSeconds() === 0 && !this.isSubmitting()
  );

  readonly formattedExpiry = computed(() => {
    const seconds = this.otpExpirySeconds();
    if (seconds === null) {
      return '';
    }
    if (seconds >= 60) {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    return `${seconds} seconds`;
  });

  private timer: ReturnType<typeof setInterval> | null = null;

  ngOnDestroy(): void {
    this.clearTimer();
    this.clearSensitiveState();
  }

  requestOtp(form: NgForm): void {
    if (form.invalid || this.isSubmitting()) {
      return;
    }

    const trimmedEmail = this.email.trim();
    this.email = trimmedEmail;
    this.errorMessage.set('');
    this.statusMessage.set('');
    this.isSubmitting.set(true);

    this.authService.requestActivationOtp(trimmedEmail)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: response => {
          this.otp = '';
          this.clearSensitiveToken();
          this.step.set('otp');
          this.statusMessage.set(
            response?.message || 'A verification code has been sent to your email.'
          );
          this.startTimers(response ?? {});
        },
        error: error => {
          const message = extractApiErrorMessage(
            error,
            'Unable to send a verification code. Check the email and try again.'
          );
          this.errorMessage.set(message);
          this.notification.error(message);
        }
      });
  }

  resendOtp(): void {
    if (!this.canResend() || this.step() !== 'otp') {
      return;
    }

    this.errorMessage.set('');
    this.statusMessage.set('');
    this.isSubmitting.set(true);

    this.authService.requestActivationOtp(this.email.trim())
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: response => {
          this.otp = '';
          this.statusMessage.set(
            response?.message || 'A new verification code has been sent.'
          );
          this.startTimers(response ?? {});
        },
        error: error => {
          const message = extractApiErrorMessage(
            error,
            'Unable to resend the verification code. Please try again.'
          );
          this.errorMessage.set(message);
          this.notification.error(message);
        }
      });
  }

  verifyOtp(form: NgForm): void {
    if (form.invalid || this.isSubmitting() || this.otpExpired()) {
      return;
    }

    this.errorMessage.set('');
    this.statusMessage.set('');
    this.isSubmitting.set(true);

    this.authService.verifyActivationOtp(this.email.trim(), this.otp.trim())
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: response => {
          const token = response?.activationToken ?? response?.token;
          if (!token) {
            this.errorMessage.set(
              'The verification response did not include an activation token. Request a new code and try again.'
            );
            return;
          }

          this.activationToken = token;
          this.hasActivationToken.set(true);
          this.tokenExpiredOrInvalid.set(false);
          this.otp = '';
          this.clearTimer();
          this.step.set('password');
          this.statusMessage.set(
            response?.message || 'Email verified. Create a password for your account.'
          );
        },
        error: error => {
          const message = extractApiErrorMessage(
            error,
            'The verification code could not be verified.'
          );
          if (/expir/i.test(message)) {
            this.otpExpired.set(true);
            this.errorMessage.set(
              'This verification code has expired. Request a new code to continue.'
            );
          } else {
            this.errorMessage.set(message);
          }
          this.notification.error(this.errorMessage());
        }
      });
  }

  activate(form: NgForm): void {
    if (
      form.invalid ||
      this.isSubmitting() ||
      !this.activationToken ||
      this.password !== this.confirmPassword
    ) {
      return;
    }

    this.errorMessage.set('');
    this.isSubmitting.set(true);

    this.authService.activateAccount({
      activationToken: this.activationToken,
      password: this.password,
      confirmPassword: this.confirmPassword
    })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.clearSensitiveState();
          this.notification.success('Account activated. You can now sign in.');
          this.router.navigate(['/login']);
        },
        error: error => {
          const message = extractApiErrorMessage(
            error,
            'Unable to activate the account. Please try again.'
          );
          if (/token|expir/i.test(message)) {
            this.clearSensitiveToken();
            this.tokenExpiredOrInvalid.set(true);
          }
          this.errorMessage.set(message);
          this.notification.error(message);
        }
      });
  }

  restartActivation(): void {
    this.clearTimer();
    this.clearSensitiveToken();
    this.otp = '';
    this.password = '';
    this.confirmPassword = '';
    this.otpExpired.set(false);
    this.otpExpirySeconds.set(null);
    this.resendCooldownSeconds.set(0);
    this.tokenExpiredOrInvalid.set(false);
    this.statusMessage.set('');
    this.errorMessage.set('');
    this.step.set('email');
  }

  private startTimers(response: ActivationEmailResponse): void {
    this.clearTimer();
    this.otpExpired.set(false);

    const cooldown = Math.max(
      0,
      Math.ceil(response.resendAfterSeconds ?? response.cooldownSeconds ?? 60)
    );
    this.resendCooldownSeconds.set(cooldown);

    const expiryRaw = response.expiresAt ?? response.otpExpiresAt;
    const expiresAtMs = expiryRaw ? Date.parse(expiryRaw) : NaN;

    let expirySeconds: number | null = null;
    if (Number.isFinite(expiresAtMs)) {
      expirySeconds = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000));
    } else if (response.expiresInSeconds !== undefined) {
      expirySeconds = Math.max(0, Math.ceil(response.expiresInSeconds));
    } else if (response.expirySeconds !== undefined) {
      expirySeconds = Math.max(0, Math.ceil(response.expirySeconds));
    } else if (response.expiresInMinutes !== undefined) {
      expirySeconds = Math.max(0, Math.ceil(response.expiresInMinutes * 60));
    } else if (response.expiryMinutes !== undefined) {
      expirySeconds = Math.max(0, Math.ceil(response.expiryMinutes * 60));
    }

    this.otpExpirySeconds.set(expirySeconds);

    if (expirySeconds === 0) {
      this.otpExpired.set(true);
      this.errorMessage.set(
        'This verification code has expired. Request a new code to continue.'
      );
    }

    this.timer = setInterval(() => {
      const nextCooldown = this.resendCooldownSeconds();
      if (nextCooldown > 0) {
        this.resendCooldownSeconds.set(nextCooldown - 1);
      }

      const currentExpiry = this.otpExpirySeconds();
      if (currentExpiry !== null && currentExpiry > 0) {
        const nextExpiry = currentExpiry - 1;
        this.otpExpirySeconds.set(nextExpiry);
        if (nextExpiry === 0) {
          this.otpExpired.set(true);
          this.errorMessage.set(
            'This verification code has expired. Request a new code to continue.'
          );
        }
      }

      if (
        this.resendCooldownSeconds() === 0 &&
        (this.otpExpirySeconds() === null || this.otpExpirySeconds() === 0)
      ) {
        this.clearTimer();
      }
    }, 1000);
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private clearSensitiveToken(): void {
    this.activationToken = null;
    this.hasActivationToken.set(false);
  }

  private clearSensitiveState(): void {
    this.clearSensitiveToken();
    this.otp = '';
    this.password = '';
    this.confirmPassword = '';
  }
}
