// Angular
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';

// Third party
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Subscription } from 'rxjs';

// Local
import { AppConstants } from 'src/app/core/constant/app.constant';
import { DashBoarTypeEnum } from 'src/app/shared/interface/enums/dashboard.enum';
import { IProjectTeam } from 'src/app/shared/interface/project/project-management';
import { ActionType } from 'src/app/shared/interface/table/column-header';
import { SortDirection } from 'src/app/shared/interface/table/data-model';
import { FilterParameter } from 'src/app/shared/interface/table/filter-paramter';
import { ProjectManagementService } from 'src/app/shared/services/project-management/project-management.service';
import { SpinnerService } from 'src/app/shared/services/spinner/spinner';
import { UtilityService } from 'src/app/shared/services/utility/utility.service';
import { CustomDialogService } from 'src/app/shared/dialog/custom-dialog.service';
import { SnackbarService } from 'src/app/shared/services/snackbar/snackbar.service';
import { SnackbarStatus } from 'src/app/shared/interface/enums/snackbar.enum';

@Component({
  selector: 'project-management',
  templateUrl: './project-management.component.html',
  styleUrls: ['./project-management.component.css']
})
export class ProjectManagementComponent implements OnInit, OnDestroy {

  columnHeaders: any[] = [];
  loading = true;
  projectTeamsData: any[] = [];
  totalCount = 0;
  filterParameter: FilterParameter;
  pageSize = AppConstants.Pagination.pageSize;
  cellRowClickEventSubscription: Subscription;
  projectInfo: IProjectTeam;

  @ViewChild(MatSort) sort: MatSort;
  @ViewChild(MatPaginator) paginator: MatPaginator;

  constructor(
    private projectManagementService: ProjectManagementService,
    private utilityService: UtilityService,
    private spinnerService: SpinnerService,
    private router: Router,
    private customDialogService: CustomDialogService,
    private snackbarService: SnackbarService,
  ) {}

  ngOnDestroy(): void {
    this.cellRowClickEventSubscription.unsubscribe();
    // Reset the click event
    this.projectManagementService.cellRowClickEvent.next({type: '', value: ''});
  }

  ngOnInit(): void {
    this.columnHeaders = this.projectManagementService.getColumnHeaders('project-management');
    this.resetFilterParameter();
    this.setFilterParamter();
    this.fetchAllProjectData();
    this.bindEvent();
  }

  onAllProjectGridChange(event: {sort: MatSort, paginator: MatPaginator}) {
    this.sort = event.sort;
    this.paginator = event.paginator;
    this.setFilterParamter();
    this.fetchAllProjectData();
  }

  isProjectTeamInfoNull() {
    return this.utilityService.isNullOrUndefined(this.projectInfo);
  }

  onNavigating() {
    this.projectInfo = (null as any);
    this.fetchAllProjectData();
  }

  onActionClicked(event: {type: ActionType, value: any}) {
    this.spinnerService.spinnerStart();
    switch(event.type) {
      case ActionType.DeactivateTeam:
        this.customDialogService
        .updateConfirmationModal({
          title: 'Deactivate Team',
          messageWithHTML: `You are about to deactivate <span class="font-bold">"${event.value.name}"<span> team.<br><br>Are you sure you want to proceed?`,
          actionButtonText: 'Deactivate',
          closeButtonText: 'Cancel',
        })
        .afterClosed()
        .subscribe({
          next: (response) => {
            if(response) {
              this.projectManagementService.deactivateProject(event.value.id).subscribe({
                next: (response) => {
                  this.fetchAllProjectData();
                  this.snackbarService.openWithComponent('Team deactivated successfully', SnackbarStatus.SUCCESS);
                },
                error: (e) => {
                  console.error(e);
                  this.snackbarService.openWithComponent(
                    'Error Occured',
                    SnackbarStatus.ERROR
                  );
                },
                complete: () => {
                  this.spinnerService.spinnerTimeOut();
                }
              });
            }
          },
          error: (e) => {
            console.error(e);
          },
          complete: () => {
            this.spinnerService.spinnerTimeOut();
          },
        });
        break;
    }
  }

  private bindEvent() {
    this.cellRowClickEventSubscription = this.projectManagementService.cellRowClickEvent.subscribe((result) => {
      if (result.type !== '' || result.value !== '') {
        this.projectInfo = result.value.row;
      }
    });
  }

  private fetchAllProjectData() {
    this.loading = true;
    this.projectTeamsData = [];
    this.projectManagementService.getAllProjects(this.filterParameter).subscribe({
      next: (response) => {
        this.totalCount = response.totalCount;
        this.projectTeamsData = response.data.map(x => {
          let projectName = `<span class="hyperlink-text redirect-link">${x.name}</span>`;
          if (x.codingConventions && x.codingConventions.length! > 0) {
            let codingConventions = '';
            const listOfCodingConventions = x.codingConventions.map(q => DashBoarTypeEnum[q]);
            codingConventions = listOfCodingConventions[0];
            if (listOfCodingConventions.length > 1) {
              codingConventions = listOfCodingConventions[0];
              for(let i = 1; i < listOfCodingConventions.length; i++) {
                if ((i + 1) === listOfCodingConventions.length) {
                  codingConventions += ' and ' + listOfCodingConventions[i];
                }  else {
                  codingConventions += ', ' + listOfCodingConventions[i];
                }
              }
            }

            const codingConventionToolip = 'Coding conventions added for ' + codingConventions;

            projectName += `<div class="d-inline-flex icon-code"><img src="./../../../../assets/icons/code.svg" height="18" width="18" alt="copy"><em title="${codingConventionToolip}">${x.codingConventions.length}</em></div>`;
          }
          return {
            projectName,
            ...x,
            actions: [ActionType.DeactivateTeam]
          };
        });
        this.loading = false;
      },
      error: (e) => {
        console.error(e);
      },
      complete: () => {
      }
    });
  }

  private setFilterParamter() {
    if (!this.utilityService.isNullOrUndefined(this.sort)) {
      this.filterParameter.sortField = this.sort.active === 'projectName' ? 'name': this.sort.active;
      this.filterParameter.sortOrder = (this.sort.direction === 'asc' || this.sort.direction === '') ? SortDirection.Ascending : SortDirection.Descending;
    }
    this.filterParameter.pageNumber = this.paginator ? this.paginator.pageIndex + 1 : 1;
    this.filterParameter.pageSize = this.paginator ? this.paginator.pageSize : AppConstants.Pagination.pageSize;
  }

  private resetFilterParameter() {
    let sortField = 'name';
    this.pageSize = AppConstants.Pagination.pageSize;
    this.filterParameter = {
      sortField: sortField,
      sortOrder: SortDirection.Ascending,
      pageNumber: 1,
      pageSize: AppConstants.Pagination.pageSize
    }
  }

  handleCreateNewTeam(): void {
    this.router.navigate(['project-management/create-team']);
  }
}
