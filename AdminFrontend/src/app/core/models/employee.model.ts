export type ActivationStatusLabel = 'Activated' | 'Pending Activation' | 'Unknown';

export const EMPLOYEE_DEPARTMENTS = [
  'IT',
  'HR',
  'Finance',
  'Marketing',
  'Sales',
  'Operations'
] as const;

export const EMPLOYEE_DESIGNATIONS = [
  'Software Developer',
  'Frontend Developer',
  'Backend Developer',
  'UI/UX Designer',
  'HR Manager',
  'Team Lead'
] as const;

export interface Employee {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  salary: number;
  isActivated?: boolean;
  IsActivated?: boolean;
  activationStatus?: string;
  ActivationStatus?: string;
}

export function getEmployeeActivationStatus(
  employee: Employee | null | undefined
): ActivationStatusLabel {
  if (!employee) {
    return 'Unknown';
  }

  const isActivated = employee.isActivated ?? employee.IsActivated;
  if (isActivated === true) {
    return 'Activated';
  }
  if (isActivated === false) {
    return 'Pending Activation';
  }

  const rawStatus = (employee.activationStatus ?? employee.ActivationStatus)?.trim().toLowerCase();
  if (rawStatus === 'activated') {
    return 'Activated';
  }
  if (rawStatus === 'pending activation' || rawStatus === 'pending') {
    return 'Pending Activation';
  }

  return 'Unknown';
}