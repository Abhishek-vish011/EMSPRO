
import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environments/environment.development";
import { Observable, tap } from "rxjs";

// Login API request
export interface LoginRequest {
  email: string;
  password: string;
}

// Logged-in user details
export interface AuthUser {
  id: number;
  fullName?: string;
  fullname?: string;
  email: string;
  role?: string;
}

// Login API response
export interface LoginResponse {
  message: string;
  token: string;
  user: AuthUser;
}

// Register API request
export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// Employee profile returned by backend API
export interface EmployeeProfile {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  salary: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthServices {

  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // Login API
  login(data: LoginRequest): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(
      `${this.apiUrl}/Auth/login`,
      data
    ).pipe(
      tap(response => {

        // Store JWT token
        sessionStorage.setItem("token", response.token);

        // Store logged-in user details
        sessionStorage.setItem("user", JSON.stringify(response.user));

      })
    );
  }

  // Get JWT token
  getToken(): string | null {
    return sessionStorage.getItem("token");
  }

  // Get logged-in user
  getUser(): AuthUser | null {

    const user = sessionStorage.getItem('user');

    return user ? JSON.parse(user) : null;
  }

  // Get logged-in employee profile
  getMyProfile(): Observable<EmployeeProfile> {

    return this.http.get<EmployeeProfile>(
      `${this.apiUrl}/EmployeeProfile/my-profile`
    );
  }

  // Logout
  logOut(): void {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  }

  // Register API
  register(data: RegisterRequest): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/Auth/register`,
      data
    );
  }
}
