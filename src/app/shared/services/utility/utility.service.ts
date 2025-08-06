// Angular
import { Injectable } from '@angular/core';

// Third party
import * as moment from 'moment';
import { MatSidenav } from '@angular/material/sidenav';

// Local
import { ShortenNamePipe } from '../../pipes/shorten.pipe';
import { Roles } from '../../interface/enums/roles';


@Injectable({
  providedIn: 'root',
})
export class UtilityService {
  sideNavRef: MatSidenav;

  constructor(
    private shortenNamePipe: ShortenNamePipe) {}

  isNullOrUndefined(value: any) {
    return value === undefined || value === null;
  }

  isEmptyOrUndefined(value: string | undefined) {
    return this.isNullOrUndefined(value) || value === '';
  }

  getListOfDates(startDate: Date, endDate: Date) {
    const dates: Date[] = [];
    let currentLoop = new Date(startDate);
    while(currentLoop <= endDate){
      const loopDate = new Date(currentLoop);
      dates.push(loopDate);
      currentLoop.setDate(currentLoop.getDate() + 1);
    }
    return dates;
  }

  getEnumKeys(enumObject: { [x: string]: any; }): string[] {
    return Object.keys(enumObject).map(key => enumObject[key]).filter(value => typeof value === 'string') as string[];
  }

  getEnumValues(enumObject: { [x: string]: any; }): number[] {
    return Object.keys(enumObject).map(key => enumObject[key]).filter(value => typeof value === 'number');
  }

  getLocalDate(value: any, showTime = false, format = 'DD/MM/YYYY') {
    if (showTime) {
      return moment(value).format(`${format} hh:mm A`);
    }
    return moment(value).format(format);
  }

  getUTCDate(value: any, showTime = false, format ='DD/MM/YYYY') {
    if (showTime) {
      return moment.utc(value).format(`${format} hh:mm A`);
    }
    return moment.utc(value).format(format);
  }

  getformattedUserAvatar(userName: string, profileImgUrl: string): string {
    let alias = '';
    if (this.isEmptyOrUndefined(profileImgUrl)) {
      alias = this.shortenNamePipe.transform(userName) + '';
    } else {
      alias = `<img src= "${profileImgUrl}" alt="${userName}" />`
    }

    return '<div class="d-inline-flex align-items-center">' + alias + `<span class="mx-2 redirect-link">${userName}</span></div>`;
  }

  getFormattedUTCDate(date: Date): string {
    const utcDate = this.getUTCDate(date, true);
    const [datePart, timePart, amOrPm] = utcDate.split(' ');

    return `${datePart} <span class="ms-4">${timePart} ${amOrPm}</span>`;
  }

  toggleDrawer(): void {
    this.sideNavRef.toggle();
  }

  createEnumFromArray(dataArray: {id: number, name: string}[]) {
    const enumObject: any = {};
  
    for (const item of dataArray) {
      const formattedName = item.name.toUpperCase().replace(/\s/g, '_');
      enumObject[formattedName] = item.id;
    }
  
    return Object.freeze(enumObject);
  }

  createMapping(allRoles: Roles, rolesMapping: {[key: string]: number[]}) {
    rolesMapping['dashboard'] = [
      allRoles.ADMIN,
      allRoles.PROMPT_APPROVER,
      allRoles.PROJECT_LEADER,
      allRoles.CONTRIBUTOR,
    ];
    rolesMapping['chat'] = [
      allRoles.ADMIN,
      allRoles.PROMPT_APPROVER,
      allRoles.PROJECT_LEADER,
      allRoles.CONTRIBUTOR,
    ];
    rolesMapping['prompt'] = [allRoles.ADMIN, allRoles.PROMPT_APPROVER];
    rolesMapping['project-management'] = [
      allRoles.ADMIN,
      allRoles.PROMPT_APPROVER,
      allRoles.PROJECT_LEADER,
    ];
  
    return rolesMapping;
  }
}
