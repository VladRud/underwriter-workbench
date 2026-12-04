import { Component, type ResourceStatus, signal, type WritableResource } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { BlockState } from './block-state';

/** Just the parts of a resource that BlockState reads. */
function fakeResource() {
  const status = signal<ResourceStatus>('loading');
  const value = signal<unknown>(undefined);
  const reload = vi.fn(() => true);
  const resource = {
    status,
    value,
    reload,
    hasValue: () => status() !== 'error' && value() !== undefined,
  } as unknown as WritableResource<unknown>;
  return { resource, status, value, reload };
}

@Component({
  imports: [BlockState],
  template: `
    <app-block-state [resource]="resource" emptyText="Nothing.">
      <ng-template>Content</ng-template>
    </app-block-state>
  `,
})
class Host {
  resource!: WritableResource<unknown>;
}

describe('BlockState', () => {
  const setup = () => {
    const fake = fakeResource();
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.resource = fake.resource;
    const text = () => {
      fixture.detectChanges();
      return (fixture.nativeElement as HTMLElement).textContent ?? '';
    };
    return { ...fake, fixture, text };
  };

  it('shows the skeleton first, then the content once data arrives', () => {
    const { status, value, text } = setup();
    expect(text()).toContain('Loading…');

    status.set('resolved');
    value.set([1]);
    expect(text()).toContain('Content');
  });

  it('shows the empty text for an empty list', () => {
    const { status, value, text } = setup();
    status.set('resolved');
    value.set([]);
    expect(text()).toContain('Nothing.');
    expect(text()).not.toContain('Content');
  });

  it('keeps the content on screen while it reloads', () => {
    const { status, value, text } = setup();
    value.set([1]);
    status.set('reloading');
    expect(text()).toContain('Content');
  });

  it('shows the error with a Retry that reloads the resource', () => {
    const { status, reload, fixture, text } = setup();
    status.set('error');
    expect(text()).toContain("Couldn't load this block.");

    (fixture.nativeElement as HTMLElement).querySelector('button')?.click();
    expect(reload).toHaveBeenCalledOnce();
  });
});
