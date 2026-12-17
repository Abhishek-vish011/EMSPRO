import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EmployeeNavbar } from '../../components/employee-navbar/employee-navbar';
import { EmployeeSidebar } from '../../components/employee-sidebar/employee-sidebar';

@Component({
  selector: 'app-employee-layout',
  imports: [RouterOutlet, EmployeeNavbar, EmployeeSidebar],
  templateUrl: './employee-layout.html',
})
export class EmployeeLayout {
  isSidebarOpen = true;

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }
}
