import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectTeamDetailComponent } from './project-team-detail.component';

describe('ProjectTeamDetailComponent', () => {
  let component: ProjectTeamDetailComponent;
  let fixture: ComponentFixture<ProjectTeamDetailComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProjectTeamDetailComponent]
    });
    fixture = TestBed.createComponent(ProjectTeamDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
