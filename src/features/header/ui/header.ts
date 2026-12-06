import { Component, inject } from '@angular/core';
import { AuthStore } from '@entities/session';
import { TaskStore } from '@entities/task';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { tasksNoun } from '../lib/greeting';
import { AccountSearch } from './account-search';
import { UserMenu } from './user-menu';

@Component({
  selector: 'app-header',
  imports: [AccountSearch, UserMenu, HlmSeparatorImports, HlmSkeletonImports],
  templateUrl: './header.html',
})
export class Header {
  protected readonly firstName = inject(AuthStore).user.firstName;
  /** Null until the tasks load; the template shows a skeleton in the number's place meanwhile. */
  protected readonly openTasks = inject(TaskStore).openTasks;
  protected readonly tasksNoun = tasksNoun;
}
