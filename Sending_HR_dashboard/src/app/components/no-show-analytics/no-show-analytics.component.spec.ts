import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoShowAnalyticsComponent } from './no-show-analytics.component';

describe('NoShowAnalyticsComponent', () => {
  let component: NoShowAnalyticsComponent;
  let fixture: ComponentFixture<NoShowAnalyticsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NoShowAnalyticsComponent]
    });
    fixture = TestBed.createComponent(NoShowAnalyticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
