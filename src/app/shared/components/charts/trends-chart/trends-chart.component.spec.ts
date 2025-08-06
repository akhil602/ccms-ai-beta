import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrendsChartComponent } from './trends-chart.component';

describe('TrendsChartComponent', () => {
  let component: TrendsChartComponent;
  let fixture: ComponentFixture<TrendsChartComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TrendsChartComponent]
    });
    fixture = TestBed.createComponent(TrendsChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
