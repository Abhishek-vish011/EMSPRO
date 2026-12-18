import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { AuthServices } from '../../../core/services/auth-services';
import { NotificationService } from '../../../core/services/notification';
import { extractApiErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {

  private authService = inject(AuthServices);
  private notification = inject(NotificationService);

  fullName: string = '';
  email: string = '';
  phone: string = '';
  password: string = '';
  confirmPassword: string = '';
  showPassword = false;
  showConfirmPassword = false;

  readonly isSubmitting = signal(false);
  readonly submitted = signal(false);
  readonly submittedMessage = signal(
    'Your registration request has been submitted and is waiting for Admin approval.'
  );
  readonly errorMessage = signal('');

  // Registration functionality
  onRegister(form: NgForm): void {

    if (form.invalid || this.isSubmitting()) {
      return;
    }

    // Validate password and confirm password
    if (this.password !== this.confirmPassword) {
      this.errorMessage.set('Password and Confirm Password do not match.');
      this.notification.error('Password and Confirm Password do not match.');
      return;
    }

    const registerData = {
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      phone: this.phone.trim(),
      password: this.password,
      confirmPassword: this.confirmPassword
    };

    this.errorMessage.set('');
    this.isSubmitting.set(true);

    this.authService.register(registerData)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: response => {
          this.password = '';
          this.confirmPassword = '';
          this.submittedMessage.set(
            response?.message ||
              'Your registration request has been submitted and is waiting for Admin approval.'
          );
          this.submitted.set(true);
          this.notification.success('Registration request submitted for Admin approval.');
        },
        error: error => {
          console.error('Registration Failed:', error);
          const message = extractApiErrorMessage(
            error,
            'Registration failed. Please try again.'
          );
          this.errorMessage.set(message);
          this.notification.error(message);
        }
      });
  }
}
