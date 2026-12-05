import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pill } from '@shared/ui';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, Pill, HlmEmptyImports],
  templateUrl: './not-found.page.html',
})
export class NotFoundPage {}
