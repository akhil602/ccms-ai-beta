import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  ResolveFn,
  RouterStateSnapshot,
} from '@angular/router';
import { UserService } from '../shared/services/user/user.service';
import { catchError, tap, throwError, forkJoin } from 'rxjs';
import { UtilityService } from '../shared/services/utility/utility.service';
export const RoleResolver: ResolveFn<any> = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const userService = inject(UserService);
  const utilityService = inject(UtilityService);
  const userRoleRequest = userService.initializeUserRoles();
  const allRolesRequest = userService.getAllRoles();

  return forkJoin([userRoleRequest, allRolesRequest]).pipe(
    tap((data) => {
      const userRole = data[0].data;
      const allRoles = data[1];
      userService.allRolesRaw = allRoles;
      userService.allRolesEnum = utilityService.createEnumFromArray(allRoles);
      userService.userRole.push(userRole.roleId);
      if (!userService.userRole.length) {
        return;
      }
    }),
    catchError((error: any) => {
      console.log('Error in fetching user role', error);
      return throwError(() => error);
    })
  );
};
