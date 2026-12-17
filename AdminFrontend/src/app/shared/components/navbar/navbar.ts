
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthServices } from '../../../core/services/auth-services';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {

  private authService = inject(AuthServices);
  private router = inject(Router);

  // Get logged-in user details
  user = this.authService.getUser();

  // Display user name
  get userName(): string {
    return this.user?.fullName || this.user?.fullname || 'Admin';
  }

  // Generate profile initial
  get userInitial(): string {
    return this.userName.charAt(0).toUpperCase();
  }

  // Logout
  logout(): void {
    this.authService.logOut();
    this.router.navigate(['/login']);
  }
}
