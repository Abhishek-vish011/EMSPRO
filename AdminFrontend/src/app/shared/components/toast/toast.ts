
import { Component, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-toast',
  imports: [NgClass],
  templateUrl: './toast.html',
  styleUrl: './toast.css',
})
export class Toast {

  notificationService = inject(NotificationService);

}
