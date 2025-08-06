import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewPromptSubmissionComponent } from './new-prompt-submission.component';

describe('NewPromptSubmissionComponent', () => {
  let component: NewPromptSubmissionComponent;
  let fixture: ComponentFixture<NewPromptSubmissionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NewPromptSubmissionComponent]
    });
    fixture = TestBed.createComponent(NewPromptSubmissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
