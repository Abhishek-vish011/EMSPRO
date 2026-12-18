import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { finalize } from 'rxjs';

import {
  EmployeeProfile as EmployeeProfileDetails,
  AuthServices
} from '../../core/services/auth-services';
import { NotificationService } from '../../core/services/notification';
import { extractApiErrorMessage } from '../../core/utils/http-error.util';

@Component({
  imports: [CurrencyPipe],
  selector: 'app-employee-profile',
  styleUrl: './employee-profile.css',
  templateUrl: './employee-profile.html',
})
export class EmployeeProfile implements OnInit {
  private authService = inject(AuthServices);
  private notification = inject(NotificationService);

  readonly profile = signal<EmployeeProfileDetails | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.authService.getMyProfile()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: profile => {
          this.profile.set(profile);
        },
        error: error => {
          const message = extractApiErrorMessage(
            error,
            'Unable to load your employee profile.'
          );
          this.errorMessage.set(message);
          this.notification.error(message);
        }
      });
  }
}
