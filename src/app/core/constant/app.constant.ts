export abstract class AppConstants {
  static readonly Pagination = {
    pageSize: 10,
    pageSizeOptions: [10, 20, 30],
    pageSizeOptionsWithLabel: [
      { label: 10, value: 10 },
      { label: 20, value: 20 },
      { label: 30, value: 30 },
    ],
  };
  static readonly EmptyGuidValue = '00000000-0000-0000-0000-000000000000';
  static readonly DefaultChatTitle = 'New Chat';

  // Toast Messages
  static readonly CodingConventionToastMsg = {
    successAdd: 'Coding Conventions have been added successfully.',
    successUpdate: 'Coding Conventions have been updated successfully.',
    errorAdd: 'Failed to add Coding Conventions, please try again later.',
    errorUpdate: 'Failed to update Coding Conventions, please try again later.',
  };
  static readonly FeedbackToastMsg = {
    error: 'Unable to save your response at this time, please try again later.',
  };

  static readonly EmidsEmailRegex = new RegExp(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  static readonly CSVFileExtension = 'csv';
  static readonly DEBOUNCE_TIME = 1000;
}
