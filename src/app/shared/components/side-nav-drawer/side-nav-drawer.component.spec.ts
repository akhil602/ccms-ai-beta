import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SideNavDrawerComponent } from './side-nav-drawer.component';

describe('SideNavDrawerComponent', () => {
  let component: SideNavDrawerComponent;
  let fixture: ComponentFixture<SideNavDrawerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SideNavDrawerComponent]
    });
    fixture = TestBed.createComponent(SideNavDrawerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
