import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '@features/header';
import { MainNav } from '@features/main-nav';
// The component itself, not HlmToasterImports: only a component class can be deferred.
import { HlmToaster } from '@spartan-ng/helm/sonner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, MainNav, HlmToaster],
  templateUrl: './app.html',
})
export class App {}
