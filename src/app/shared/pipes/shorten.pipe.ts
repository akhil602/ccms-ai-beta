// Angular
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'shortName',
    pure: false
  })

export class ShortenNamePipe implements PipeTransform {

  transform(value: string) {
    if(value === '' || value === undefined || value === null) {
        return;
    }

    const currValArr = value.toUpperCase().split(' ');
    const firstElem = currValArr[0].slice(0, 1);
    const lastElem = currValArr[currValArr.length-1].slice(0, 1);
    const extractedName = firstElem+lastElem;
    return `<span class="img-wrapper">${extractedName}</span>`;
  }
}
