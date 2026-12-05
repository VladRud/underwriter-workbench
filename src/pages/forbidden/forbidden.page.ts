import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pill } from '@shared/ui';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';

@Component({
  selector: 'app-forbidden-page',
  imports: [RouterLink, Pill, HlmEmptyImports],
  templateUrl: './forbidden.page.html',
})
export class ForbiddenPage {}
