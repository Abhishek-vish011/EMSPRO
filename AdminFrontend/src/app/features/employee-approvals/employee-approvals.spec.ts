import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { environment } from '../../../environments/environment.development';
import { EmployeeApprovals } from './employee-approvals';

describe('EmployeeApprovals', () => {
  let component: EmployeeApprovals;
  let fixture: ComponentFixture<EmployeeApprovals>;
  let httpTesting: HttpTestingController;

  const sampleRequests = [
    {
      id: 7,
      fullName: 'Priya Nair',
      email: 'priya@example.com',
      phone: '9876543210',
      requestDate: '2026-12-16T10:30:00Z',
      status: 'Pending'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeApprovals],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeApprovals);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    vi.restoreAllMocks();
  });

  it('loads and displays pending registration requests', () => {
    fixture.detectChanges();

    const req = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeRegistration/pending-requests`
    );
    expect(req.request.method).toBe('GET');
    req.flush(sampleRequests);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Priya Nair');
    expect(text).toContain('priya@example.com');
    expect(text).toContain('9876543210');
    expect(text).toContain('Pending');
  });

  it('approves a request with department, designation, and salary and refreshes the list', async () => {
    fixture.detectChanges();
    httpTesting
      .expectOne(`${environment.apiUrl}/EmployeeRegistration/pending-requests`)
      .flush(sampleRequests);
    fixture.detectChanges();

    component.openApproval(sampleRequests[0]);
    fixture.detectChanges();
    await fixture.whenStable();

    const deptSelect = fixture.nativeElement.querySelector(
      '#approval-department'
    ) as HTMLSelectElement;
    const desigSelect = fixture.nativeElement.querySelector(
      '#approval-designation'
    ) as HTMLSelectElement;
    const salaryInput = fixture.nativeElement.querySelector(
      '#approval-salary'
    ) as HTMLInputElement;

    deptSelect.value = 'IT';
    deptSelect.dispatchEvent(new Event('change'));
    desigSelect.value = 'Software Developer';
    desigSelect.dispatchEvent(new Event('change'));
    salaryInput.value = '85000';
    salaryInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));

    const approveReq = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeRegistration/approve/7`
    );
    expect(approveReq.request.method).toBe('POST');
    expect(approveReq.request.body).toEqual({
      department: 'IT',
      designation: 'Software Developer',
      salary: 85000
    });
    approveReq.flush({});

    const refreshReq = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeRegistration/pending-requests`
    );
    refreshReq.flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'There are no pending approval requests.'
    );
  });

  it('rejects a request after confirmation and refreshes the list', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    fixture.detectChanges();
    httpTesting
      .expectOne(`${environment.apiUrl}/EmployeeRegistration/pending-requests`)
      .flush(sampleRequests);
    fixture.detectChanges();

    component.reject(sampleRequests[0]);

    const rejectReq = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeRegistration/reject/7`
    );
    expect(rejectReq.request.method).toBe('POST');
    expect(rejectReq.request.body).toEqual({});
    rejectReq.flush({});

    const refreshReq = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeRegistration/pending-requests`
    );
    refreshReq.flush([]);
    fixture.detectChanges();

    expect(component.requests()).toEqual([]);
  });
});
