import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RoleResolver } from '../resolver/roles.resolver';
import { map } from 'rxjs';
import { UserService } from '../shared/services/user/user.service';
import { UtilityService } from '../shared/services/utility/utility.service';

export const RouteGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const userService = inject(UserService);
  const utilityService = inject(UtilityService);
  return RoleResolver(route, state).pipe(
    map((data: any) => {
      const currentPath = route.routeConfig?.path;
      const userRole = data[0].data;
      userService.rolesMapping = utilityService.createMapping(
        userService.allRolesEnum,
        userService.rolesMapping
      );
      if (
        checkRoleHasAccess(
          currentPath,
          userService.rolesMapping,
          userRole.roleId
        )
      ) {
        return true;
      } else {
        router.navigate(['/dashboard']);
        return false;
      }
    })
  );
};

function checkRoleHasAccess(
  currentPath: any,
  rolesMapping: any,
  userRole: number
) {
  const currentPathRoles = rolesMapping[currentPath];
  if (currentPathRoles.includes(userRole)) {
    return true;
  } else {
    return false;
  }
}