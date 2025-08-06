import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PromptDetailsComponent } from './prompt-details.component';

describe('PromptDetailsComponent', () => {
  let component: PromptDetailsComponent;
  let fixture: ComponentFixture<PromptDetailsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PromptDetailsComponent]
    });
    fixture = TestBed.createComponent(PromptDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
