import { TestBed } from '@angular/core/testing';

import { MaskTextService } from './mask-text.service';

describe('MaskTextService', () => {
  let service: MaskTextService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MaskTextService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
