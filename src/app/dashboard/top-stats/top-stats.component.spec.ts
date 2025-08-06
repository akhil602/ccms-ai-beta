import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopStatsComponent } from './top-stats.component';

describe('TopStatsComponent', () => {
  let component: TopStatsComponent;
  let fixture: ComponentFixture<TopStatsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TopStatsComponent]
    });
    fixture = TestBed.createComponent(TopStatsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
