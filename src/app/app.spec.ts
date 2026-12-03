import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';

@Component({ template: '' })
class DummyPage {}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([
          { path: '', component: DummyPage },
          { path: 'perfumes', component: DummyPage },
          { path: 'admin', component: DummyPage },
        ]),
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  // El componente raiz solo monta el router: no hay ningun titulo propio.
  it('monta el outlet del router', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  it('oculta Elixir Chat en /admin y lo habilita en rutas publicas', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    await router.navigateByUrl('/admin');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(app.esAdmin()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).querySelector('app-sommelier-bot')).toBeNull();

    await router.navigateByUrl('/perfumes');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(app.esAdmin()).toBe(false);
  });
});
