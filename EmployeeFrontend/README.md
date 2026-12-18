# EmployeeFrontend

Independent Angular application containing the Employee login, dashboard/profile, tasks, attendance, and settings screens.

Run from this directory:

```powershell
npm install
ng serve --port 4300
```

The application retains the existing API base URL and JWT endpoint behavior from `src/environments`.

## Employee onboarding

- **Request an Account** submits full name, email, phone, and password to `POST /api/EmployeeRegistration/register`. A successful request remains pending Admin approval; it does not create an employee profile or sign the employee in.
- Employees added by an Admin use `/activate-account`: request an email code with `POST /api/EmployeeActivation/verify-email`, verify it with `POST /api/EmployeeActivation/verify-otp`, then set a password with `POST /api/EmployeeActivation/activate-account`.
- After login, **My Profile** retrieves the Admin-assigned employee details from `GET /api/EmployeeProfile/my-profile`.

Run the frontend checks from this directory:

```powershell
npm run build
npm test -- --watch=false
```
