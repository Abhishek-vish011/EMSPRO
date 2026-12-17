
import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthServices } from '../../../core/services/auth-services';
import { NotificationService } from '../../../core/services/notification';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {

  private authService = inject(AuthServices);
  private notification = inject(NotificationService);
  private router = inject(Router);

  fullName: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  showPassword = false;
  showConfirmPassword = false;

  // Registration functionality
  onRegister(form: NgForm): void {

    if (form.invalid) {
      return;
    }

    // Validate password and confirm password
    if (this.password !== this.confirmPassword) {

      this.notification.error(
        'Password and Confirm Password do not match.'
      );

      return;
    }

    const registerData = {
      fullName: this.fullName,
      email: this.email,
      password: this.password,
      confirmPassword: this.confirmPassword
    };

    this.authService.register(registerData).subscribe({

      // Successful registration
      next: (response) => {

        console.log('Registration successful:', response);

        this.notification.success('Account created successfully!');

        this.router.navigate(['/login']);

      },

      // Registration failed
      error: (error) => {

        console.error('Registration Failed:', error);

        const message =
          error.error?.message ||
          'Registration failed. Please try again.';

        this.notification.error(message);

      }

    });

  }

}
