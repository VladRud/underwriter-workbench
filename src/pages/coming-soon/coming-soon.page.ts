import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-coming-soon-page',
  imports: [RouterLink, HlmButtonImports],
  templateUrl: './coming-soon.page.html',
})
export class ComingSoonPage {
  /** From route data. */
  readonly section = input<string>();
}
