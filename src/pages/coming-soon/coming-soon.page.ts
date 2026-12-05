import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pill } from '@shared/ui';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';

@Component({
  selector: 'app-coming-soon-page',
  imports: [RouterLink, Pill, HlmEmptyImports],
  templateUrl: './coming-soon.page.html',
})
export class ComingSoonPage {
  /** From route data. */
  readonly section = input<string>();
}
