import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopStatsDrawerComponent } from './top-stats-drawer.component';

describe('TopStatsDrawerComponent', () => {
  let component: TopStatsDrawerComponent;
  let fixture: ComponentFixture<TopStatsDrawerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TopStatsDrawerComponent]
    });
    fixture = TestBed.createComponent(TopStatsDrawerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
