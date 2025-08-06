// Angular
import { Component, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';

// Third party
import { ChangeEvent } from '@ckeditor/ckeditor5-angular';
// Local
import  ClassicEditor from '@ckeditor/ckeditor5-build-classic';


@Component({
  selector: 'text-editor',
  templateUrl: './text-editor.component.html',
  styleUrls: ['./text-editor.component.css']
})
export class TextEditorComponent implements OnInit {

  Editor = ClassicEditor;
  config: any;

  @Input() editorId: number;
  @Input() data: string;
  @Input() isDisabled = false;
  @Input() placeholder = '';

  @Output() onContentChange = new EventEmitter<string>();
  @Output() onContentBlur = new EventEmitter<any>();

  @ViewChild('ckeditorReference') ckeditorReferenceElement: any;

  constructor() { }

  ngOnInit(): void {
    this.initializeTextEditorConfig();
  }

  focusTextEditor() {
    this.ckeditorReferenceElement.editorInstance.editing.view.focus();
  }

  onEditorDataChange({ editor }: any) {
    this.onContentChange.emit(editor.getData());
  }

  onCkEditorBlur(event: any) {
    this.onContentBlur.emit();
  }

  private initializeTextEditorConfig() {
    this.config = {
      toolbar: {
        items: [
          'text', '|', 'numberedList', '|', 'bold',
          '|', 'italic', '|', 'insertTable'
        ],
        shouldNotGroupWhenFull: false
      },
      fontColor: '#FFF',
      uniqueId: this.editorId,
      placeholder: this.placeholder
    };

  }
}
