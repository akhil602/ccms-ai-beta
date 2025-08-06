// Angular
import { Component, Input } from '@angular/core';
import { Illustration } from '../../interface/enums/Illustration.enum';

@Component({
  selector: 'no-record-found',
  templateUrl: './no-record-found.component.html',
  styleUrls: ['./no-record-found.component.css'],
})
export class NoRecordFoundComponent {

  illustrationTypeEnum = Illustration;

  @Input() title = 'No Prompt Used, Yet';
  @Input() discription = `Once your team begins using the extension, you'll find the relevant data here.`;
  @Input() nameProjectTeam = 'Create Project Team';
  @Input() illustrationTypeIcon = Illustration.NoRecordsConfusedResponse;

}
