
import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthServices } from '../../../core/services/auth-services';
import { NotificationService } from '../../../core/services/notification';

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

  // Login functionality
  onLogin(form: NgForm): void {

    if (form.invalid) {
      return;
    }

    const loginData = {
      email: this.email.trim(),
      password: this.password,
    };

    this.authService.login(loginData).subscribe({

      next: (response) => {

        console.log('Login Successful:', response);

        // Get logged-in user's role
        const role = response.user.role?.toLowerCase();

        this.notification.success('Login successful!');

        // Keep this application restricted to administrator accounts.
        if (role === 'admin') {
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

        const message =
          error.error?.message || 'Invalid email or password.';

        this.notification.error(message);

      }

    });
  }
}
