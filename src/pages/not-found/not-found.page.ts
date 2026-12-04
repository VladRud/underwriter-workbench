import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, HlmButtonImports, HlmEmptyImports],
  templateUrl: './not-found.page.html',
})
export class NotFoundPage {}
