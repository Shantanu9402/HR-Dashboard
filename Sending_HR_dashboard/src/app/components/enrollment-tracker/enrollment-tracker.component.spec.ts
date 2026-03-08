import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnrollmentTrackerComponent } from './enrollment-tracker.component';

describe('EnrollmentTrackerComponent', () => {
  let component: EnrollmentTrackerComponent;
  let fixture: ComponentFixture<EnrollmentTrackerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EnrollmentTrackerComponent]
    });
    fixture = TestBed.createComponent(EnrollmentTrackerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
