import { Component } from '@angular/core';

interface Copo {
  left: string;
  size: number;
  duracion: string;
  retraso: string;
  opacidad: number;
  deriva: string;
  dorado: boolean;
  cristal: boolean;
}

/** 15 copos finos y lentos acelerados por GPU para la edición estacional hasta Reyes. */
const COPOS_NAVIDAD: readonly Copo[] = [
  { left: '4%', size: 9, duracion: '17s', retraso: '-2s', opacidad: 0.36, deriva: '18px', dorado: true, cristal: true },
  { left: '10%', size: 6, duracion: '15s', retraso: '-9s', opacidad: 0.42, deriva: '-12px', dorado: false, cristal: false },
  { left: '17%', size: 10, duracion: '20s', retraso: '-5s', opacidad: 0.34, deriva: '22px', dorado: true, cristal: true },
  { left: '24%', size: 7, duracion: '16s', retraso: '-13s', opacidad: 0.45, deriva: '-16px', dorado: false, cristal: false },
  { left: '31%', size: 11, duracion: '22s', retraso: '-3s', opacidad: 0.30, deriva: '14px', dorado: true, cristal: true },
  { left: '38%', size: 6, duracion: '14s', retraso: '-7s', opacidad: 0.40, deriva: '-10px', dorado: false, cristal: false },
  { left: '45%', size: 9, duracion: '19s', retraso: '-15s', opacidad: 0.32, deriva: '20px', dorado: true, cristal: true },
  { left: '53%', size: 7, duracion: '16s', retraso: '-1s', opacidad: 0.38, deriva: '-14px', dorado: false, cristal: false },
  { left: '60%', size: 10, duracion: '21s', retraso: '-11s', opacidad: 0.34, deriva: '16px', dorado: true, cristal: true },
  { left: '67%', size: 6, duracion: '15s', retraso: '-6s', opacidad: 0.44, deriva: '-18px', dorado: false, cristal: false },
  { left: '74%', size: 11, duracion: '23s', retraso: '-16s', opacidad: 0.30, deriva: '15px', dorado: true, cristal: true },
  { left: '81%', size: 7, duracion: '17s', retraso: '-4s', opacidad: 0.42, deriva: '-14px', dorado: false, cristal: false },
  { left: '87%', size: 10, duracion: '19s', retraso: '-10s', opacidad: 0.36, deriva: '16px', dorado: true, cristal: true },
  { left: '93%', size: 6, duracion: '15s', retraso: '-12s', opacidad: 0.40, deriva: '-12px', dorado: false, cristal: false },
  { left: '71%', size: 8, duracion: '18s', retraso: '-8s', opacidad: 0.34, deriva: '12px', dorado: false, cristal: true },
];

@Component({
  selector: 'app-nieve-navidad',
  standalone: true,
  template: `
    <div
      class="elixir-nieve pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
      aria-hidden="true"
    >
      @for (c of copos; track $index) {
        <span
          class="elixir-copo"
          [style.left]="c.left"
          [style.width.px]="c.size"
          [style.height.px]="c.size"
          [style.animationDuration]="c.duracion"
          [style.animationDelay]="c.retraso"
          [style.--elixir-op]="c.opacidad"
          [style.--elixir-dx]="c.deriva"
        >
          @if (c.cristal) {
            <svg
              viewBox="0 0 24 24"
              fill="none"
              [attr.stroke]="c.dorado ? '#C8A96A' : '#FFFFFF'"
              stroke-width="1.8"
              stroke-linecap="round"
              class="size-full drop-shadow-[0_1px_2px_rgba(25,20,16,0.18)]"
            >
              <path d="M12 2v20M4.93 7l14.14 10M19.07 7 4.93 17" />
            </svg>
          } @else {
            <span
              class="block size-full rounded-full shadow-[0_0_6px_rgba(200,169,106,0.45)]"
              [style.background]="c.dorado ? '#D8BC82' : '#FFFFFF'"
            ></span>
          }
        </span>
      }
    </div>
  `,
})
export class NieveNavidad {
  readonly copos = COPOS_NAVIDAD;
}
