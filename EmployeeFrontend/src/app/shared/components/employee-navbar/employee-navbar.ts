
import { Component, inject, output } from '@angular/core';
import { Router } from '@angular/router';
import { AuthServices } from '../../../core/services/auth-services';

@Component({
  selector: 'app-employee-navbar',
  imports: [],
  templateUrl: './employee-navbar.html',
  styleUrl: './employee-navbar.css'
})
export class EmployeeNavbar {

  private authService = inject(AuthServices);
  private router = inject(Router);

  // Notify parent dashboard when menu button is clicked
  toggleSidebar = output<void>();

  logout(): void {
    this.authService.logOut();
    this.router.navigate(['/login']);
  }

  // Emit sidebar toggle event
  onToggleSidebar(): void {
    this.toggleSidebar.emit();
  }
}
