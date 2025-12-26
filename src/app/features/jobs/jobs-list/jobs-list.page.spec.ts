import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobsListPage } from './jobs-list.page';

describe('JobsListPage', () => {
  let component: JobsListPage;
  let fixture: ComponentFixture<JobsListPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(JobsListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
