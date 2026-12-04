import { Component, inject } from '@angular/core';
import { Pill } from '@shared/ui';

import { WorkQueueTableStore } from '../model/work-queue-table.store';

/** The filter pills above the queue: one is on at a time. */
@Component({
  selector: 'app-work-queue-filters',
  imports: [Pill],
  templateUrl: './work-queue-filters.html',
  host: { role: 'group', 'aria-label': 'Work queue filter', class: 'flex flex-wrap gap-2' },
})
export class WorkQueueFilters {
  protected readonly store = inject(WorkQueueTableStore);
}
