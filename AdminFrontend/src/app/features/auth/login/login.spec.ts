import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should enforce password rules and preserve the value when toggling visibility', () => {
    fixture.detectChanges();

    const passwordInput = fixture.nativeElement.querySelector(
      'input[name="password"]'
    ) as HTMLInputElement;

    passwordInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Password is required.');

    passwordInput.value = 'Aa1!aaa';
    passwordInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Password must contain at least 8 characters.'
    );

    passwordInput.value = 'lowercase1!';
    passwordInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Use at least one uppercase letter'
    );

    const showButton = fixture.nativeElement.querySelector(
      'button[aria-label="Show password"]'
    ) as HTMLButtonElement;
    showButton.click();
    fixture.detectChanges();

    expect(passwordInput.type).toBe('text');
    expect(passwordInput.value).toBe('lowercase1!');

    const hideButton = fixture.nativeElement.querySelector(
      'button[aria-label="Hide password"]'
    ) as HTMLButtonElement;
    hideButton.click();
    fixture.detectChanges();

    expect(passwordInput.type).toBe('password');
    expect(passwordInput.value).toBe('lowercase1!');
  });
});
