import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment.development';
import { EmployeeProfile } from './employee-profile';

describe('EmployeeProfile', () => {
  let component: EmployeeProfile;
  let fixture: ComponentFixture<EmployeeProfile>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeProfile],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeProfile);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create and display assigned employee profile', () => {
    fixture.detectChanges();

    const req = httpTesting.expectOne(
      `${environment.apiUrl}/EmployeeProfile/my-profile`
    );
    expect(req.request.method).toBe('GET');
    req.flush({
      id: 42,
      fullName: 'Sam Taylor',
      email: 'sam@example.com',
      phone: '9876543210',
      department: 'IT',
      designation: 'Software Developer',
      salary: 85000
    });
    fixture.detectChanges();

    expect(component).toBeTruthy();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Sam Taylor');
    expect(text).toContain('IT');
    expect(text).toContain('Software Developer');
  });
});
