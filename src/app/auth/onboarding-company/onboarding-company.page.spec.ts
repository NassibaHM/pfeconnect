import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OnboardingCompanyPage } from './onboarding-company.page';

describe('OnboardingCompanyPage', () => {
  let component: OnboardingCompanyPage;
  let fixture: ComponentFixture<OnboardingCompanyPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(OnboardingCompanyPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
