import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OptimisticService } from '@shared/lib';

import { type Task, TaskStatus, TaskType } from './task.model';
import { TaskStore } from './task.store';

const task = (id: number, status: TaskStatus): Task => ({
  id,
  originator: 'Ann Lee',
  accountId: 101,
  accountName: 'Maritime',
  lob: 'Property',
  type: TaskType.Email,
  status,
  createdAt: '2025-01-01',
});

describe('TaskStore', () => {
  const setup = async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), OptimisticService],
    });
    const store = TestBed.inject(TaskStore);
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick();
    http
      .expectOne((request) => request.url === '/api/workQueue')
      .flush([task(1, TaskStatus.New), task(2, TaskStatus.PendingReview)]);
    await TestBed.inject(ApplicationRef).whenStable();
    return { store, http };
  };

  it('completes a task at once and keeps it once the server agrees', async () => {
    const { store, http } = await setup();
    const done = store.complete(1);
    expect(store.openTasks()).toBe(1);
    expect(store.isPending(1)).toBe(true);

    const request = http.expectOne({ method: 'PATCH', url: '/api/workQueue/1' });
    expect(request.request.body).toEqual({ status: TaskStatus.Completed });
    request.flush(task(1, TaskStatus.Completed));
    expect(await done).toBe(true);
    expect(store.openTasks()).toBe(1);
  });

  it('brings the open count back when the server refuses', async () => {
    const { store, http } = await setup();
    const done = store.complete(1);
    expect(store.openTasks()).toBe(1);

    http
      .expectOne({ method: 'PATCH', url: '/api/workQueue/1' })
      .flush(null, { status: 500, statusText: 'Server error' });
    expect(await done).toBe(false);
    expect(store.openTasks()).toBe(2);
  });
});
