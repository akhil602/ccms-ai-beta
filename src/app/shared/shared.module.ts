// Angular
import { CommonModule, DatePipe } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// Third party
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSortModule } from '@angular/material/sort';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
import { NgChartsModule } from 'ng2-charts';
import { MarkdownModule } from 'ngx-markdown';

// Local
import { DataTableComponent } from './components/data-table/data-table.component';
import { FilterDropdownComponent } from './components/filter-dropdown/filter-dropdown.component';
import { TextEditorComponent } from './components/text-editor/text-editor.component';
import { ReadMoreLessComponent } from './components/read-more-less/read-more-less.component';
import { ErrorRecordFoundComponent } from './components/error-record-found/error-record-found.component';
import { NoRecordFoundComponent } from './components/no-record-found/no-record-found.component';
import { SideNavDrawerComponent } from './components/side-nav-drawer/side-nav-drawer.component';
import { StepperComponent } from './components/stepper/stepper.component';
import { ErrorFoundComponent } from './components/error-found/error-found.component';
import { ReportsSectionComponent } from './components/reports-section/reports-section.component';
import { TableComponent } from './components/table/table.component';
import { BubbleChartComponent } from './components/charts/bubble-chart/bubble-chart.component';
import { DoughnutChartComponent } from './components/charts/doughnut-chart/doughnut-chart.component';
import { KeywordChartComponent } from './components/charts/keyword-chart/keyword-chart.component';
import { LegendsComponent } from './components/charts/legends/legends.component';
import { ProgressChartComponent } from './components/charts/progress-chart/progress-chart.component';
import { StackedBarChartComponent } from './components/charts/stacked-bar-chart/stacked-bar-chart.component';
import { TrendsChartComponent } from './components/charts/trends-chart/trends-chart.component';
import { DrawerComponent } from './components/drawer/drawer.component';
import { DateDisplayPipe } from './pipes/date-display.pipe';
import { SortPipe } from './pipes/sort.pipe';
import { ShortenNamePipe } from './pipes/shorten.pipe';
import { ConfirmationDialogComponent } from './components/confirmation-dialog/confirmation-dialog.component';
import { DropdownComponent } from './components/dropdown/dropdown/dropdown.component';
import { TextAreaResizeDirective } from './directives/auto-size.directive';
import { NewPromptSubmissionComponent } from '../chat/new-prompt-submission/new-prompt-submission.component';

@NgModule({
  declarations: [
    DataTableComponent,
    FilterDropdownComponent,
    DropdownComponent,
    TextEditorComponent,
    ReadMoreLessComponent,
    NoRecordFoundComponent,
    ErrorFoundComponent,
    ErrorRecordFoundComponent,
    SideNavDrawerComponent,
    StepperComponent,
    ReportsSectionComponent,
    TableComponent,
    ConfirmationDialogComponent,
    DrawerComponent,
    ProgressChartComponent,
    TrendsChartComponent,
    StackedBarChartComponent,
    BubbleChartComponent,
    KeywordChartComponent,
    DoughnutChartComponent,
    LegendsComponent,
    ShortenNamePipe,
    DateDisplayPipe,
    SortPipe,
    TextAreaResizeDirective,
    NewPromptSubmissionComponent
  ],
  imports: [
    CommonModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    CKEditorModule,
    MatPaginatorModule,
    MatTabsModule,
    MatTableModule,
    MatSortModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatSidenavModule,
    MatSlideToggleModule,
    MatListModule,
    MatDatepickerModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatNativeDateModule,
    MatDialogModule,
    MatButtonModule,
    MatSelectModule,
    MatCheckboxModule,
    NgChartsModule,
    MarkdownModule.forRoot(),
    DatePipe
  ],
  exports: [
    CommonModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    CKEditorModule,
    MatPaginatorModule,
    MatTabsModule,
    MatTableModule,
    MatSortModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatSlideToggleModule,
    MatListModule,
    MatDatepickerModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatNativeDateModule,
    MatDialogModule,
    MatButtonModule,
    MatSelectModule,
    MatCheckboxModule,
    MatSidenavModule,
    NgChartsModule,
    MarkdownModule,
    DataTableComponent,
    FilterDropdownComponent,
    DropdownComponent,
    TextEditorComponent,
    ReadMoreLessComponent,
    SideNavDrawerComponent,
    StepperComponent,
    ErrorFoundComponent,
    ErrorRecordFoundComponent,
    NoRecordFoundComponent,
    ReportsSectionComponent,
    TableComponent,
    ConfirmationDialogComponent,
    DrawerComponent,
    ProgressChartComponent,
    TrendsChartComponent,
    StackedBarChartComponent,
    BubbleChartComponent,
    KeywordChartComponent,
    DoughnutChartComponent,
    LegendsComponent,
    ShortenNamePipe,
    DatePipe,
    DateDisplayPipe,
    SortPipe,
    TextAreaResizeDirective,
    NewPromptSubmissionComponent
  ],
  providers: [
    DatePipe,
    ShortenNamePipe,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SharedModule {}
