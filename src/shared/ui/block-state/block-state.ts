import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  contentChild,
  input,
  TemplateRef,
  type WritableResource,
} from '@angular/core';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { Pill } from '../pill/pill';

/**
 * Loading, error (with Retry) and empty states around a block's content.
 * The content is an `<ng-template>`, so it renders only once the data is there.
 */
@Component({
  selector: 'app-block-state',
  imports: [NgTemplateOutlet, Pill, HlmEmptyImports, HlmSkeletonImports],
  templateUrl: './block-state.html',
})
export class BlockState {
  readonly resource = input.required<WritableResource<unknown>>();
  /** Defaults to "the value is an empty array". */
  readonly empty = input<boolean>();
  readonly emptyText = input('Nothing here yet.');
  /** Skeleton lines while loading (44px each): as many as fill the loaded block, so the page doesn't jump when it comes. */
  readonly rows = input(3);

  protected readonly content = contentChild.required(TemplateRef);
  protected readonly skeletonRows = computed(() =>
    Array.from({ length: this.rows() }, (_, i) => i),
  );
  protected readonly state = computed(() => {
    const res = this.resource();
    if (res.status() === 'error') return 'error';
    if (!res.hasValue() || res.status() === 'loading') return 'loading';
    const value = res.value();
    return (this.empty() ?? (Array.isArray(value) && value.length === 0)) ? 'empty' : 'ready';
  });
}
