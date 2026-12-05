import { Component, inject } from '@angular/core';
import { TaskStore } from '@entities/task';
import { BlockState, FocusFallback } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';

import { WorkQueueTableStore } from '../model/work-queue-table.store';
import { WorkQueueFilters } from './work-queue-filters';
import { WorkQueueGrid } from './work-queue-grid';

/** The Work Queue block: provides the store and lays out the filters and the table. */
@Component({
  selector: 'app-work-queue',
  imports: [BlockState, FocusFallback, WorkQueueFilters, WorkQueueGrid, HlmCardImports],
  providers: [WorkQueueTableStore],
  templateUrl: './work-queue.html',
})
export class WorkQueue {
  protected readonly store = inject(WorkQueueTableStore);
  /** The tasks request, for the block's loading and error states. */
  protected readonly tasks = inject(TaskStore).tasks;
}
