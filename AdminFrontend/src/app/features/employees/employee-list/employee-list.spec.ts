import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { environment } from '../../../../environments/environment.development';
import { EmployeeList } from './employee-list';

describe('EmployeeList', () => {
  let component: EmployeeList;
  let fixture: ComponentFixture<EmployeeList>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeList],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeList);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('displays Pending Activation and Activated statuses for employees', () => {
    fixture.detectChanges();

    const req = httpTesting.expectOne(`${environment.apiUrl}/Employee`);
    req.flush([
      {
        id: 1,
        fullName: 'Pending Emp',
        email: 'pending@example.com',
        phone: '9876543210',
        department: 'IT',
        designation: 'Software Developer',
        salary: 60000,
        isActivated: false
      },
      {
        id: 2,
        fullName: 'Active Emp',
        email: 'active@example.com',
        phone: '9876543211',
        department: 'HR',
        designation: 'HR Manager',
        salary: 75000,
        isActivated: true
      }
    ]);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Pending Activation');
    expect(text).toContain('Activated');
  });
});
