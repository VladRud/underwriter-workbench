import { Component, computed, inject } from '@angular/core';
import { AuthStore } from '@entities/session';
import { TaskStore } from '@entities/task';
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
  private readonly openTasks = inject(TaskStore).openTasks;

  /** Until the count comes, a hidden stand-in of the same length holds the line, so the page doesn't jump on a phone. */
  protected readonly tasksText = computed(() => openTasksText(this.openTasks() ?? 10));
  protected readonly tasksLoaded = computed(() => this.openTasks() !== null);
}
