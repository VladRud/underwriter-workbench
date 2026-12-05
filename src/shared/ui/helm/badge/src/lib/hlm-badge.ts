import { Directive, input } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';
import { type VariantProps, cva } from 'class-variance-authority';

const badgeVariants = cva(
  'h-6 gap-1 rounded-4xl border border-transparent px-2.5 py-0.5 text-xs font-medium transition-all has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&>ng-icon]:text-[length:--spacing(3)] group/badge focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:ring-[3px] [&>ng-icon]:pointer-events-none',
  {
    variants: {
      variant: {
        // Theme: the message status badges are navy on the mockup.
        default: 'bg-brand text-primary-foreground [a]:hover:bg-brand/80',
        secondary: 'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
        destructive:
          'bg-destructive/10 [a]:hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 text-destructive dark:bg-destructive/20',
        outline: 'border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground',
        ghost: 'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
        link: 'text-primary underline-offset-4 hover:underline',
        // Theme, as on the mockups. Solid status badges (loss ratio) keep WCAG AA text contrast,
        // so green gets dark text where the mockup has white.
        success: 'bg-success text-background font-semibold',
        warning: 'bg-warning text-warning-foreground font-semibold',
        danger: 'bg-destructive text-primary-foreground font-semibold',
        // A filled navy badge (appetite) and a blue outlined one (triage, winnability).
        accent: 'bg-accent text-accent-foreground font-semibold',
        info: 'border-info text-info',
        // Theme: a count next to a menu group, a rounded square as on the mockup; the open group's is outlined.
        counter: 'h-10 min-w-9 rounded-lg bg-muted text-2xl font-normal text-foreground',
        'counter-active':
          'h-10 min-w-9 rounded-lg border-foreground bg-muted text-2xl font-normal text-foreground',
      },
      // Theme: the mockups use 12px badges in tables and 16px ones in cards.
      size: {
        default: '',
        lg: 'h-7 px-3 text-base',
        // The Overall Score pill (39px).
        // Theme: the Overall Score pill, 40 tall; 14px sides (the mockup's 16 would wrap it under the figure).
        xl: 'h-10 px-3.5 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export type BadgeVariants = VariantProps<typeof badgeVariants>;

@Directive({
  selector: '[hlmBadge],hlm-badge',
  exportAs: 'hlmBadge',
  host: {
    'data-slot': 'badge',
    '[attr.data-variant]': 'variant()',
  },
})
export class HlmBadge {
  public readonly variant = input<BadgeVariants['variant']>('default');
  public readonly size = input<BadgeVariants['size']>('default');

  constructor() {
    classes(() => badgeVariants({ variant: this.variant(), size: this.size() }));
  }
}
