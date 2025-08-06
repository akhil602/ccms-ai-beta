import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PromptDetailsDrawerComponent } from './prompt-details-drawer.component';

describe('PromptDetailsDrawerComponent', () => {
  let component: PromptDetailsDrawerComponent;
  let fixture: ComponentFixture<PromptDetailsDrawerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PromptDetailsDrawerComponent]
    });
    fixture = TestBed.createComponent(PromptDetailsDrawerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
