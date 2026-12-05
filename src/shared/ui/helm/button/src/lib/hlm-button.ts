import { Directive, input, signal } from '@angular/core';
import { BrnButton } from '@spartan-ng/brain/button';
import { classes } from '@spartan-ng/helm/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ClassValue } from 'cn';
import { injectBrnButtonConfig } from './hlm-button.token';

// Theme: buttons are 16px on the mockups (base class below: text-base). An aria-disabled button looks disabled
// but keeps focus and hover (an action that just finished keeps keyboard focus; a viewer still gets the tooltip).
// Its click is checked by the caller.
export const buttonVariants = cva(
  "focus-visible:border-ring focus-visible:ring-ring/50 data-[matches-spartan-invalid=true]:ring-destructive/20 dark:data-[matches-spartan-invalid=true]:ring-destructive/40 data-[matches-spartan-invalid=true]:border-destructive dark:data-[matches-spartan-invalid=true]:border-destructive/50 rounded-md border border-transparent bg-clip-padding text-base font-medium focus-visible:ring-3 active:not-aria-[haspopup]:translate-y-px data-[matches-spartan-invalid=true]:ring-3 [&_ng-icon:not([class*='text-'])]:text-[length:--spacing(4)] group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_ng-icon]:pointer-events-none [&_ng-icon]:shrink-0",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/80',
        outline:
          'border-border bg-background hover:bg-muted hover:text-foreground dark:bg-secondary dark:border-border dark:hover:bg-muted aria-expanded:bg-muted aria-expanded:text-foreground shadow-xs',
        secondary:
          'bg-secondary text-secondary-foreground aria-expanded:bg-secondary aria-expanded:text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]',
        ghost:
          'hover:bg-muted hover:text-foreground dark:hover:bg-muted/50 aria-expanded:bg-muted aria-expanded:text-foreground',
        // Theme: red text in the lighter danger tone, readable on the dark tint.
        destructive:
          'bg-destructive/10 hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/20 text-danger focus-visible:border-destructive/40 dark:hover:bg-destructive/20',
        // Theme: the lighter blue keeps 4.5:1 on the dark background.
        link: 'text-info underline-offset-4 hover:underline',
        // Theme: a blue-outlined toolbar button (Filter, Sort on the mockup).
        tool: 'border-info bg-transparent text-info hover:bg-info/10',
        // Theme: a light ring on the dark rows (the row ⋮ on the mockups).
        ring: 'border-[1.5px] border-foreground bg-transparent hover:bg-muted',
        // Theme: a green-tinted pill (the attachments chip on the mockup).
        soft: 'bg-success/40 font-normal text-foreground hover:bg-success/50',
        // Theme: a green filled pill with dark text (Apply on the mockup); white on this green fails contrast.
        success: 'bg-success text-background hover:bg-success/80',
      },
      size: {
        default:
          'h-9 gap-1.5 px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_ng-icon:not([class*='text-'])]:text-[length:--spacing(3)]",
        sm: 'h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5',
        lg: 'h-10 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        icon: 'size-9',
        'icon-xs':
          "size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_ng-icon:not([class*='text-'])]:text-[length:--spacing(3)]",
        'icon-sm':
          'size-8 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md',
        'icon-lg': 'size-10',
        // Theme: the big action pill on the mockup (Apply: 56 tall, 18px text).
        xl: 'h-14 min-w-44 gap-2 px-6 text-lg font-light',
        // Theme: a link that lines up with the text around it ("Review details →").
        inline: 'h-auto gap-1 p-0 text-base font-normal',
      },
    },
    // The soft chip and the success and destructive buttons are pills whatever their size (the size sets its own radius).
    compoundVariants: [
      // The attachments chip is 28px tall with roomier sides, as measured.
      { variant: 'soft', class: 'h-7 rounded-full px-5' },
      { variant: 'success', class: 'rounded-full' },
      { variant: 'destructive', class: 'rounded-full' },
      // Next to an md pill (Cancel), a destructive button keeps the same width.
      { variant: 'destructive', size: 'lg', class: 'min-w-30' },
    ],
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;

@Directive({
  selector: 'button[hlmBtn], a[hlmBtn]',
  exportAs: 'hlmBtn',
  hostDirectives: [{ directive: BrnButton, inputs: ['disabled'] }],
  host: { 'data-slot': 'button' },
})
export class HlmButton {
  private readonly _config = injectBrnButtonConfig();

  private readonly _additionalClasses = signal<ClassValue>('');

  public readonly variant = input<ButtonVariants['variant']>(this._config.variant);

  public readonly size = input<ButtonVariants['size']>(this._config.size);

  constructor() {
    classes(() => [
      buttonVariants({ variant: this.variant(), size: this.size() }),
      this._additionalClasses(),
    ]);
  }

  setClass(classes: string): void {
    this._additionalClasses.set(classes);
  }
}
