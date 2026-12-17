import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EmployeeSidebar } from './employee-sidebar';

describe('EmployeeSidebar', () => {
  let component: EmployeeSidebar;
  let fixture: ComponentFixture<EmployeeSidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeSidebar],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeSidebar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
