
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

  // Login functionality
  onLogin(form: NgForm): void {

    if (form.invalid || this.isSubmitting()) {
      return;
    }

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

        // Get logged-in user's role
        const role = response.user.role?.toLowerCase();

        // Keep this application restricted to administrator accounts.
        if (role === 'admin') {
          this.notification.success('Login successful!');
          this.router.navigate(['/dashboard']);
        }
        else {
          this.authService.logOut();
          this.notification.error('Invalid user role for the Admin portal.');
        }

      },

      // Login failed
      error: (error) => {

        console.error('Login failed:', error);

        const message = extractApiErrorMessage(error, 'Invalid email or password.');

        this.notification.error(message);

      }

    });
  }
}
