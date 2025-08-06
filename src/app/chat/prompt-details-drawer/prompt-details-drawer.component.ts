// Core
import { Component, Input } from '@angular/core';

// Local
import { LibrarySearchResponse } from 'src/app/Interfaces/chat';

@Component({
  selector: 'app-prompt-details-drawer',
  templateUrl: './prompt-details-drawer.component.html',
  styleUrls: ['./prompt-details-drawer.component.scss'],
})
export class PromptDetailsDrawerComponent {
  @Input() details: LibrarySearchResponse | null;

  getCount(count: number): string {
    if (count >= 1000 && count < 1000000)
      return `${(count / 1000).toFixed(1)}K`;
    else if (count >= 1000000)
      return `${(count / 1000000).toFixed(1)}M`;
    return `${count}`;
  }
}
