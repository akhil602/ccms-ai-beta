// Angular
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

// Third party
import { Subject, debounceTime } from 'rxjs';

// Local
import { APIResponse } from 'src/app/Interfaces/APIResponse';
import { AppConstants } from 'src/app/core/constant/app.constant';
import { IDropDown } from 'src/app/shared/interface/drop-down/IDropdown';
import { DashBoarTypeEnum } from 'src/app/shared/interface/enums/dashboard.enum';
import { SnackbarStatus } from 'src/app/shared/interface/enums/snackbar.enum';
import { PromptService } from 'src/app/shared/services/prompt/prompt.service';
import { SearchService } from 'src/app/shared/services/search/search.service';
import { SnackbarService } from 'src/app/shared/services/snackbar/snackbar.service';
import { SpinnerService } from 'src/app/shared/services/spinner/spinner';
import { UtilityService } from 'src/app/shared/services/utility/utility.service';
import { CategoryAndFrameworkDetails } from 'src/app/shared/types/category-and-framework-details';

@Component({
  selector: 'new-prompt-submission',
  templateUrl: './new-prompt-submission.component.html',
  styleUrls: ['./new-prompt-submission.component.css']
})
export class NewPromptSubmissionComponent implements OnInit, OnChanges {
  selectedCategoryOption: IDropDown<number>;
  tagList: string[];
  currentTagValue = '';
  categoryDropdownItems: IDropDown<number>[] = [];
  frameworksDropdownItems: IDropDown<number>[] = [];
  promptDetailForm: FormGroup;
  delay = AppConstants.DEBOUNCE_TIME;
  tagsDropdownList = false;
  minSearchCharacterLength = 2;
  checked = false;
  disabled = false;
  searchQuerySubject: Subject<string> = new Subject();
  selectedcategoryItem: any;
  selectedframeworkItem: any;
  serviceType = DashBoarTypeEnum;
  
  @Input() selectedPromptsTextFromChat: string;
  @Input() isPromptAutoApproveVisible: boolean;
  @Input() selectedServiceType: DashBoarTypeEnum;

  @Output() reloadData = new EventEmitter<boolean>();

  constructor(
    private spinnerService: SpinnerService,
    private snackbarService: SnackbarService,
    private _fb: FormBuilder,
    private searchService: SearchService,
    private promptService: PromptService,
    private utilityService: UtilityService,
  ) {
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setupSearchTagObservable();
    this.getCategoryAndFrameworkList();
    this.promptDetailForm.valueChanges.subscribe((val)=>{
      if (this.utilityService.isNullOrUndefined(this.promptService.serviceType)) {
        this.selectedServiceType = DashBoarTypeEnum.Dev;
      } else {
        this.selectedServiceType = this.promptService.serviceType;
      }
    })

  }
  
  ngOnChanges() {
    this.promptDetailForm?.get('content')?.patchValue(this.selectedPromptsTextFromChat);
    this.promptDetailForm?.get('serviceType')?.patchValue(this.selectedServiceType);
  }
  
  getCategoryAndFrameworkList() {
    this.searchService
    .getCategoryAndFrameworkList(this.selectedServiceType)
    .subscribe((result: CategoryAndFrameworkDetails) => {
      this.categoryDropdownItems = result.categories.map((category) => ({
        label: category.name,
        value: category.id,
      }));
      this.frameworksDropdownItems = result.frameworks.map((framework) => ({
        label: framework.name,
        value: framework.id,
      }));
    });
  }

  setupSearchTagObservable() {
    this.searchQuerySubject
      .pipe(
        debounceTime(this.delay)
      )
      .subscribe((searchQuery) => {
        this.spinnerService.spinnerStart();
        this.searchService.getTagsByName(searchQuery.trim()).subscribe({
          next: (data: APIResponse) => {
            if (data.isSuccess) {
              this.tagList = data.data as string[];
            } else {
              this.tagList = [];
            }
          },
          error: (e) => {
          },
          complete: () => {
            this.spinnerService.spinnerTimeOut();
          },
        });
      });
  }

  removeTag(index: number) {
    const gettaglist = this.promptDetailForm.value.tags;
    gettaglist.splice(index, 1);
  }

  onEnter(event: any) {
    this.currentTagValue = event.target.value;
    if (event.target.value.length >= this.minSearchCharacterLength) {
      this.tagsDropdownList = true;
      this.searchQuerySubject.next(this.currentTagValue.toLocaleLowerCase());
      // validating event and Enter button pressed
      if (event.keyCode === 13) {
        this.createTag(this.currentTagValue);
      }
    }
  }

  createTag(val: string) {
    const prevTagValue = this.promptDetailForm.controls['tags'].value ?? [];

    if (!prevTagValue.some((x: string) => x === val)) {
      this.promptDetailForm.controls['tags'].patchValue([...prevTagValue, val]);
      (document.getElementById('currentTagsInput') as HTMLInputElement).value = '';
    } else {
      this.snackbarService.openWithComponent(
        `Tag Already Exists`,
        SnackbarStatus.ERROR
      );
    }
    this.tagsDropdownList = false;
  }

  submitPrompt() {
    this.spinnerService.spinnerStart();
    this.promptDetailForm.get('attachments')?.patchValue([]);
    this.promptDetailForm.get('scoreReason')?.patchValue('');
    this.promptService.submitNewPrompt(this.promptDetailForm.value).subscribe({
      next: (data: any) => {
        if(data.isSuccess) {    
            this.snackbarService.openWithComponent(
              `Prompt has been added to the library`,
              SnackbarStatus.SUCCESS);
              this.resetData();
              this.initializeForm();
              this.utilityService.toggleDrawer();
              this.reloadData.emit(true);
        }
        else {
          this.snackbarService.openWithComponent(
            'Prompt already exists',
            SnackbarStatus.ERROR
          )};
      },
      error: (e) => {
        this.snackbarService.openWithComponent(
          'Error Occurred',
          SnackbarStatus.ERROR
        )
      },
      complete: () => {
        this.spinnerService.spinnerTimeOut();
      }
    })
  }

  onChange(event: any) {
    this.checked = event.checked;
  }

  setDropDown(type: string, val: any) {
    if(type === 'category') {
      this.selectedcategoryItem = this.categoryDropdownItems.find(x=> x.value === val);
      this.promptDetailForm.get('categoryId')?.patchValue(val);
    } else {
      this.selectedframeworkItem = this.frameworksDropdownItems.find(x=> x.value === val);
      this.promptDetailForm.get('frameworkId')?.patchValue(val);
    }
    console.log(this.promptDetailForm);
  }

  private initializeForm() {
    this.promptDetailForm = this._fb.group({
      name: ['', Validators.required],
      content: ['', Validators.required],
      description: [''],
      categoryId: ['', Validators.required],
      frameworkId: [this.selectedServiceType === this.serviceType.Product ? 1 : '', Validators.required],
      tags: [[], Validators.required],
      domain: ['', Validators.required],
      attachments: [[]],
      scoreReason: [''],
      serviceType: [this.selectedServiceType],
      isApproved: [this.checked],
    });
  }

  resetData() {
    this.promptDetailForm.reset();
    this.selectedcategoryItem = null;
    this.selectedframeworkItem = null;
  }

}
