import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddMemberDetailComponent } from './add-member-detail.component';

describe('AddMemberDetailComponent', () => {
  let component: AddMemberDetailComponent;
  let fixture: ComponentFixture<AddMemberDetailComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AddMemberDetailComponent]
    });
    fixture = TestBed.createComponent(AddMemberDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
