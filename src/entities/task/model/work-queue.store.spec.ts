import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Task, TaskStatus } from './task.model';
import { WorkQueueStore } from './work-queue.store';

describe('WorkQueueStore.openTasks', () => {
  let store: WorkQueueStore;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(WorkQueueStore);
    backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
  });

  const task = (id: number, status: TaskStatus) => ({ id, status }) as Task;

  it('is null while loading, then counts the tasks that are not completed', async () => {
    expect(store.openTasks()).toBeNull();

    backend
      .expectOne((req) => req.url === '/api/workQueue')
      .flush([
        task(1, TaskStatus.New),
        task(2, TaskStatus.PendingReview),
        task(3, TaskStatus.Completed),
      ]);
    await TestBed.inject(ApplicationRef).whenStable();

    expect(store.openTasks()).toBe(2);
  });

  it('stays null when the request fails', async () => {
    backend
      .expectOne((req) => req.url === '/api/workQueue')
      .flush(null, { status: 500, statusText: 'Error' });
    await TestBed.inject(ApplicationRef).whenStable();

    expect(store.openTasks()).toBeNull();
  });
});
