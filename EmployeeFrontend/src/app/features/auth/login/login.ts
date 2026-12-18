import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { AuthServices } from '../../../core/services/auth-services';
import { NotificationService } from '../../../core/services/notification';
import { extractApiErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {

  private authService = inject(AuthServices);
  private notification = inject(NotificationService);
  private router = inject(Router);

  // Store login form values
  email: string = '';
  password: string = '';
  showPassword = false;
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');

  // Login functionality
  onLogin(form: NgForm): void {

    if (form.invalid || this.isSubmitting()) {
      return;
    }

    this.errorMessage.set('');
    this.isSubmitting.set(true);
    const loginData = {
      email: this.email.trim(),
      password: this.password,
    };

    this.authService.login(loginData)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          console.log('Login Successful:', response);

          const user = response.user;
          const role = user?.role?.toLowerCase();
          const status = user?.status?.trim().toLowerCase();

          if (role !== 'employee') {
            this.authService.logOut();
            const message = 'Invalid user role for the Employee portal.';
            this.errorMessage.set(message);
            this.notification.error(message);
            return;
          }

          if (user?.isApproved === false || status === 'pending' || status === 'pending approval') {
            this.authService.logOut();
            const message = 'Your registration request is still waiting for Admin approval.';
            this.errorMessage.set(message);
            this.notification.error(message);
            return;
          }

          if (user?.isActivated === false) {
            this.authService.logOut();
            const message = 'Your account is pending activation. Please complete email OTP activation first.';
            this.errorMessage.set(message);
            this.notification.error(message);
            return;
          }

          this.notification.success('Login successful!');
          this.router.navigate(['/dashboard']);
        },

        // Login failed
        error: (error) => {
          console.error('Login failed:', error);
          const message = extractApiErrorMessage(error, 'Invalid email or password.');
          this.errorMessage.set(message);
          this.notification.error(message);
        }
      });
  }
}
