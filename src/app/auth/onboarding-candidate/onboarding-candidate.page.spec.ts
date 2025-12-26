import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OnboardingCandidatePage } from './onboarding-candidate.page';

describe('OnboardingCandidatePage', () => {
  let component: OnboardingCandidatePage;
  let fixture: ComponentFixture<OnboardingCandidatePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(OnboardingCandidatePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
