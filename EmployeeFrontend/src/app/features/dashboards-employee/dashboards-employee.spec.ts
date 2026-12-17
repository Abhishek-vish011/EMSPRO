import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardsEmployee } from './dashboards-employee';

describe('DashboardsEmployee', () => {
  let component: DashboardsEmployee;
  let fixture: ComponentFixture<DashboardsEmployee>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardsEmployee],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardsEmployee);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
