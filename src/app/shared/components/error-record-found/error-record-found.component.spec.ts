import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ErrorRecordFoundComponent } from './error-record-found.component';

describe('ErrorRecordFoundComponent', () => {
  let component: ErrorRecordFoundComponent;
  let fixture: ComponentFixture<ErrorRecordFoundComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ErrorRecordFoundComponent]
    });
    fixture = TestBed.createComponent(ErrorRecordFoundComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
