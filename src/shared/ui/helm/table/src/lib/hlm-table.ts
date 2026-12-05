import { booleanAttribute, Directive, input } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: 'div[hlmTableContainer]',
  exportAs: 'hlmTableContainer',
  host: { 'data-slot': 'table-container' },
})
export class HlmTableContainer {
  constructor() {
    classes(() => 'relative w-full overflow-x-auto');
  }
}

/**
 * Directive to apply Shadcn-like styling to a <table> element.
 */
@Directive({
  selector: 'table[hlmTable]',
  exportAs: 'hlmTable',
  host: { 'data-slot': 'table' },
})
export class HlmTable {
  /** Theme: `lg` body rows are 67px, as the policies table on the mockup (the dashboard tables' rows are 62px). */
  public readonly size = input<'default' | 'lg'>('default');

  constructor() {
    // Theme: table text is 16px on the mockups.
    classes(() => [
      'w-full caption-bottom text-base',
      this.size() === 'lg' && '[&_tbody_td]:pt-2.25 [&_tbody_td]:pb-2.75',
    ]);
  }
}

/**
 * Directive to apply Shadcn-like styling to a <thead> element
 * within an HlmTable context.
 */
@Directive({
  selector: 'thead[hlmTHead],thead[hlmTableHeader]',
  exportAs: 'hlmTHead',
  host: { 'data-slot': 'table-header' },
})
export class HlmTHead {
  /** Theme: stays at the top while the table scrolls inside its container. */
  public readonly sticky = input(false, { transform: booleanAttribute });

  constructor() {
    classes(() => ['[&_tr]:border-b', this.sticky() && 'sticky top-0 z-10']);
  }
}

/**
 * Directive to apply Shadcn-like styling to a <tbody> element
 * within an HlmTable context.
 */
@Directive({
  selector: 'tbody[hlmTBody],tbody[hlmTableBody]',
  exportAs: 'hlmTBody',
  host: { 'data-slot': 'table-body' },
})
export class HlmTBody {
  constructor() {
    classes(() => '[&_tr:last-child]:border-0');
  }
}

/**
 * Directive to apply Shadcn-like styling to a <tfoot> element
 * within an HlmTable context.
 */
@Directive({
  selector: 'tfoot[hlmTFoot],tfoot[hlmTableFooter]',
  exportAs: 'hlmTFoot',
  host: { 'data-slot': 'table-footer' },
})
export class HlmTFoot {
  /** Theme: stays at the bottom while the table scrolls inside its container (filled with the card colour, so rows pass under it). */
  public readonly sticky = input(false, { transform: booleanAttribute });

  constructor() {
    // Theme: the TOTAL row has no fill on the mockup.
    classes(() => [
      'border-t font-medium [&>tr]:last:border-b-0',
      this.sticky() && 'bg-card sticky bottom-0 z-10',
    ]);
  }
}

/**
 * Directive to apply Shadcn-like styling to a <tr> element
 * within an HlmTable context.
 */
@Directive({
  selector: 'tr[hlmTr],tr[hlmTableRow]',
  exportAs: 'hlmTr',
  host: { 'data-slot': 'table-row' },
})
export class HlmTr {
  /** Theme: a row that opens something on click shows the pointer. */
  public readonly interactive = input(false, { transform: booleanAttribute });

  constructor() {
    classes(() => [
      // Theme: zebra rows with a 2px line between them, as measured on the mockups; a row being saved (aria-busy) is dimmed;
      // the row with keyboard focus is outlined, not only lighter.
      'even:bg-table-stripe hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=selected]:bg-accent border-b-2 border-table-divider transition-colors has-aria-expanded:bg-accent/60 aria-busy:opacity-60',
      this.interactive() && 'cursor-pointer',
    ]);
  }
}

/**
 * Directive to apply Shadcn-like styling to a <th> element
 * within an HlmTable context.
 */
@Directive({
  selector: 'th[hlmTh],th[hlmTableHead]',
  exportAs: 'hlmTh',
  host: { 'data-slot': 'table-head' },
})
export class HlmTh {
  /** Theme: `end` for money columns. */
  public readonly align = input<'start' | 'end'>('start');

  constructor() {
    classes(() => [
      // Theme: an opaque 32px header band with small caps labels, as on the mockups (opaque so a sticky header hides
      // the rows). The first and last cells sit 20px in from the edges.
      'bg-muted text-muted-foreground h-8 px-2 first:ps-5 last:pe-5 align-middle text-xs font-medium uppercase whitespace-nowrap [&:has([role=checkbox])]:pe-0 [&_button]:uppercase',
      this.align() === 'end' ? 'text-end' : 'text-start',
    ]);
  }
}

/**
 * Directive to apply Shadcn-like styling to a <td> element
 * within an HlmTable context.
 */
@Directive({
  selector: 'td[hlmTd],td[hlmTableCell]',
  exportAs: 'hlmTd',
  host: { 'data-slot': 'table-cell' },
})
export class HlmTd {
  /** Theme: `end` for money columns. */
  public readonly align = input<'start' | 'end'>('start');

  constructor() {
    classes(() => [
      // Theme: values line up with the first line of a two-line cell, and the edges sit 20px in, as on the mockups.
      'p-2 first:ps-5 last:pe-5 align-top whitespace-nowrap [&:has([role=checkbox])]:pe-0',
      this.align() === 'end' && 'text-end',
    ]);
  }
}

/**
 * Directive to apply Shadcn-like styling to a <caption> element
 * within an HlmTable context.
 */
@Directive({
  selector: 'caption[hlmCaption],caption[hlmTableCaption]',
  exportAs: 'hlmCaption',
  host: { 'data-slot': 'table-caption' },
})
export class HlmCaption {
  constructor() {
    classes(() => 'text-muted-foreground mt-4 text-sm');
  }
}
