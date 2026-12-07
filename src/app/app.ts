import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CookieBanner } from './shared/cookie-banner';
import { SommelierBot } from './shared/sommelier-bot';
import { NieveNavidad } from './shared/nieve-navidad';
import { esTemporadaNavidad } from './core/temporada';

function esRutaAdmin(url: string): boolean {
  return /^\/admin(?:[/?#]|$)/.test(url);
}

@Component({
  imports: [RouterOutlet, CookieBanner, SommelierBot, NieveNavidad],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('elixir-store');
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly esAdmin = signal(false);
  readonly esNavidad = esTemporadaNavidad();

  constructor(router: Router) {
    const rutaInicial = this.isBrowser ? window.location.pathname : router.url;
    this.esAdmin.set(esRutaAdmin(rutaInicial));

    router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe((e) => {
        this.esAdmin.set(esRutaAdmin(e.urlAfterRedirects));

        // Solo en el navegador: en el SSR no existe window/requestAnimationFrame.
        if (!this.isBrowser) return;
        const hayAncla = e.urlAfterRedirects.includes('#');
        if (hayAncla) return;
        requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0 }));
      });
  }
}