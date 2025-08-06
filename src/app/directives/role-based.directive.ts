import { Directive, ViewContainerRef, TemplateRef, Input } from '@angular/core';
import { UserService } from '../shared/services/user/user.service';

@Directive({
  selector: '[appRoleBased]',
})
export class RoleBasedDirective {
  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainerRef: ViewContainerRef,
    private userService: UserService
  ) {}

  @Input() set appRoleBased(allowedRoles: number[]) {
    const userRoles = this.userService.userRole;
    if (userRoles.some((role) => allowedRoles.includes(role))) {
      this.viewContainerRef.createEmbeddedView(this.templateRef);
    } else {
      this.viewContainerRef.clear();
    }
  }
}
