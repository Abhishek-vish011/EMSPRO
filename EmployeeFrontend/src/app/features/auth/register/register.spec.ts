import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { Register } from './register';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate matching passwords and toggle each field independently', () => {
    fixture.detectChanges();

    const passwordInput = fixture.nativeElement.querySelector(
      'input[name="password"]'
    ) as HTMLInputElement;
    const confirmPasswordInput = fixture.nativeElement.querySelector(
      'input[name="confirmPassword"]'
    ) as HTMLInputElement;

    passwordInput.value = 'lowercase1!';
    passwordInput.dispatchEvent(new Event('input'));
    passwordInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Use at least one uppercase letter'
    );

    passwordInput.value = 'StrongPass1!';
    passwordInput.dispatchEvent(new Event('input'));
    confirmPasswordInput.value = 'DifferentPass1!';
    confirmPasswordInput.dispatchEvent(new Event('input'));
    confirmPasswordInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Passwords do not match.');

    const showPasswordButton = fixture.nativeElement.querySelector(
      'button[aria-label="Show password"]'
    ) as HTMLButtonElement;
    showPasswordButton.click();
    fixture.detectChanges();

    expect(passwordInput.type).toBe('text');
    expect(confirmPasswordInput.type).toBe('password');
    expect(passwordInput.value).toBe('StrongPass1!');

    const showConfirmPasswordButton = fixture.nativeElement.querySelector(
      'button[aria-label="Show confirm password"]'
    ) as HTMLButtonElement;
    showConfirmPasswordButton.click();
    fixture.detectChanges();

    expect(confirmPasswordInput.type).toBe('text');
    expect(confirmPasswordInput.value).toBe('DifferentPass1!');
  });
});
