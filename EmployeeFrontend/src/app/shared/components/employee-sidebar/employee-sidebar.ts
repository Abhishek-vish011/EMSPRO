
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-employee-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './employee-sidebar.html',
  styleUrl: './employee-sidebar.css',
})
export class EmployeeSidebar {}
