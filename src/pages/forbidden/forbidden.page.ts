import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';

@Component({
  selector: 'app-forbidden-page',
  imports: [RouterLink, HlmButtonImports, HlmEmptyImports],
  templateUrl: './forbidden.page.html',
})
export class ForbiddenPage {}
