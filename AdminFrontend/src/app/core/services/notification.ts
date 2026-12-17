
import { Injectable, signal } from '@angular/core';

// Notification types
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

// Notification structure
export interface Notification {
  id: number;
  message: string;
  type: NotificationType;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  // Store all active notifications
  notifications = signal<Notification[]>([]);

  // Generate unique notification ID
  private nextId = 1;

  // Show notification
  show(message: string, type: NotificationType): void {

    const id = this.nextId++;

    const notification: Notification = {
      id,
      message,
      type
    };

    this.notifications.update(current => [...current, notification]);

    // Automatically remove after 3 seconds
    setTimeout(() => {
      this.remove(id);
    }, 3000);
  }

  // Success notification
  success(message: string): void {
    this.show(message, 'success');
  }

  // Error notification
  error(message: string): void {
    this.show(message, 'error');
  }

  // Warning notification
  warning(message: string): void {
    this.show(message, 'warning');
  }

  // Info notification
  info(message: string): void {
    this.show(message, 'info');
  }

  // Remove notification
  remove(id: number): void {
    this.notifications.update(current =>
      current.filter(item => item.id !== id)
    );
  }
}
