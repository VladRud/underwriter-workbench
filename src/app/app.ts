import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '@features/header';
import { MainNav } from '@features/main-nav';
import { HlmToasterImports } from '@spartan-ng/helm/sonner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, MainNav, HlmToasterImports],
  templateUrl: './app.html',
})
export class App {}
