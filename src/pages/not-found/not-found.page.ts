import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, HlmButtonImports],
  templateUrl: './not-found.page.html',
})
export class NotFoundPage {}
