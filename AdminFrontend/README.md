# AdminFrontend

Independent Angular application containing the Admin login, dashboard, and employee-management screens.

Run from this directory:

```powershell
npm install
ng serve --port 4200
```

The application retains the existing API base URL and JWT endpoint behavior from `src/environments`.

## Employee onboarding

- **Add Employee** creates an employee profile through `POST /api/Employee`; it does not submit login credentials.
- The employee list and details show `Pending Activation` or `Activated` from the API's `isActivated`/`IsActivated` value.
- **Employee Approval Requests** loads `GET /api/EmployeeRegistration/pending-requests`. Approvals submit department, designation, and salary to `POST /api/EmployeeRegistration/approve/{id}`; rejections use `POST /api/EmployeeRegistration/reject/{id}`.

Run the frontend checks from this directory:

```powershell
npm run build
npm test -- --watch=false
```
