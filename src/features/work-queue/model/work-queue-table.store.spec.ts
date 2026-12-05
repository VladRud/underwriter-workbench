import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { type Task, TaskStatus, TaskType } from '@entities/task';
import { OptimisticService } from '@shared/lib';

import { WorkQueueFilter, WorkQueueTableStore } from './work-queue-table.store';

@Component({ template: '' })
class Page {}

const task = (id: number, status: TaskStatus, type = TaskType.Email) =>
  ({ id, status, type }) as Task;

describe('WorkQueueTableStore', () => {
  const setup = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [
        OptimisticService,
        provideRouter([{ path: 'dashboard', component: Page }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        WorkQueueTableStore,
      ],
    });
    const harness = await RouterTestingHarness.create(url);
    const store = TestBed.inject(WorkQueueTableStore);
    TestBed.tick();
    TestBed.inject(HttpTestingController)
      .expectOne((r) => r.url === '/api/workQueue')
      .flush([
        task(1, TaskStatus.New, TaskType.UnderwriterReferral),
        task(2, TaskStatus.PendingReview),
        task(3, TaskStatus.Completed),
      ]);
    await harness.fixture.whenStable();
    return { store, router: TestBed.inject(Router) };
  };

  it('shows the tasks under the filter from the URL and counts every filter', async () => {
    const { store } = await setup('/dashboard?wq-filter=referrals');
    expect(store.filteredTasks().map((t) => t.id)).toEqual([1]);
    expect(store.filterOptions().map((t) => t.count)).toEqual([2, 1, 1]);
  });

  it('lists every task under Assigned but counts only the open ones', async () => {
    const { store } = await setup('/dashboard');
    expect(store.filteredTasks()).toHaveLength(3);
    expect(store.filterOptions()[0].count).toBe(2);
  });

  it('writes the chosen tab to the URL and leaves the default out', async () => {
    const { store, router } = await setup('/dashboard');
    store.patch({ filter: WorkQueueFilter.PendingReview });
    await vi.waitFor(() => expect(router.url).toBe('/dashboard?wq-filter=pending'));
    expect(store.filteredTasks().map((t) => t.id)).toEqual([2]);

    store.patch({ filter: WorkQueueFilter.Assigned });
    await vi.waitFor(() => expect(router.url).toBe('/dashboard'));
  });
});
