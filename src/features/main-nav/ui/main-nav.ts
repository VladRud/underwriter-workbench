import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideArrowRight,
  lucideBuilding2,
  lucideDatabase,
  lucideFileInput,
  lucideGoal,
  lucideHouse,
  lucideKeyRound,
  lucideUsers,
} from '@ng-icons/lucide';
import { Pill } from '@shared/ui';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { NAV_ITEMS } from '../model/nav-items';

/** Pill navigation; the arrows show up only when the pills overflow. */
@Component({
  selector: 'app-main-nav',
  imports: [RouterLink, RouterLinkActive, NgIcon, Pill, HlmButtonImports],
  providers: [
    provideIcons({
      lucideArrowLeft,
      lucideArrowRight,
      lucideBuilding2,
      lucideDatabase,
      lucideFileInput,
      lucideGoal,
      lucideHouse,
      lucideKeyRound,
      lucideUsers,
    }),
  ],
  templateUrl: './main-nav.html',
})
export class MainNav {
  protected readonly items = NAV_ITEMS;
  protected readonly overflows = signal(false);
  protected readonly atStart = signal(true);
  protected readonly atEnd = signal(true);

  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.update());
      observer.observe(this.list().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected update(): void {
    const el = this.list().nativeElement;
    this.overflows.set(el.scrollWidth > el.clientWidth);
    this.atStart.set(el.scrollLeft <= 0);
    this.atEnd.set(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
  }

  protected scroll(direction: 1 | -1): void {
    const el = this.list().nativeElement;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' });
  }
}
