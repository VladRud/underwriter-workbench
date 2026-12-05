import { inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

/**
 * Closes a dialog that is a child route (`/dashboard/new-account`): back to the parent route, with the query
 * (the parent's filters) kept and the page left where it was. Call in the dialog component's injection context.
 */
export function routeDialogCloser(): () => void {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  // The parent route, not `..`: a dialog path may have several segments (`policies/:policyId/edit`).
  return () =>
    void router.navigate(['.'], {
      relativeTo: route.parent,
      queryParamsHandling: 'preserve',
      scroll: 'manual',
    });
}
