import { Component, computed, inject } from '@angular/core';
import { AuthStore } from '@entities/session';
import { WorkQueueStore } from '@entities/task';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { openTasksText } from '../lib/greeting';
import { AccountSearch } from './account-search';
import { UserMenu } from './user-menu';

@Component({
  selector: 'app-header',
  imports: [AccountSearch, UserMenu, HlmSeparatorImports, HlmSkeletonImports],
  templateUrl: './header.html',
})
export class Header {
  protected readonly firstName = inject(AuthStore).user.firstName;
  private readonly openTasks = inject(WorkQueueStore).openTasks;

  protected readonly tasksText = computed(() => {
    const count = this.openTasks();
    return count === null ? '' : openTasksText(count);
  });
}
