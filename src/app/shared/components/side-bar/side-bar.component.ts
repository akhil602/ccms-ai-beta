import { Component, OnInit } from '@angular/core';
import { UserService } from '../../services/user/user.service';
import { Roles } from '../../interface/enums/roles';

@Component({
  selector: 'app-side-bar',
  templateUrl: './side-bar.component.html',
  styleUrls: ['./side-bar.component.css'],
})
export class SideBarComponent implements OnInit {
  public Roles: Roles;
  constructor(private userService: UserService) {
  }

  ngOnInit(): void {
      this.Roles = this.userService.allRolesEnum;
  }
}
