import { Component, input } from '@angular/core';

@Component({
  selector: 'app-gorro-navidad',
  standalone: true,
  template: `
    <svg
      [class]="svgClass()"
      viewBox="0 0 80 54"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M17 39 C19 19, 32 7, 48 8 C58 9, 64 16, 67 25 C61 19, 55 19, 53 25 C52 29, 54 34, 57 39 Z"
        fill="#B91C1C"
        stroke="#7F1D1D"
        stroke-width="1.35"
        stroke-linejoin="round"
      />
      <path
        d="M47 16 C52 16, 56 20, 54 27 C52 22, 48 20, 44 21 Z"
        fill="#7F1D1D"
        opacity="0.5"
      />
      <path
        d="M22 36 C24 21, 34 12, 46 11 C39 16, 36 25, 37 36 Z"
        fill="#EF4444"
        opacity="0.45"
      />
      <path
        d="M14 40 C13 36, 17 33, 21 35 C24 32, 29 32, 32 35 C36 32, 41 32, 44 35 C48 32, 53 33, 56 35 C60 34, 62 38, 60 42 C58 46, 53 46, 49 45 C44 47, 39 46, 36 45 C31 47, 26 46, 23 45 C18 46, 14 44, 14 40 Z"
        fill="#FDFBF7"
        stroke="#C8A96A"
        stroke-width="1.3"
        stroke-linejoin="round"
      />
      <path
        d="M67 21 C70 20, 73 22, 73 25 C75 27, 74 31, 71 32 C69 35, 65 34, 63 31 C61 29, 61 25, 64 23 C65 21, 66 21, 67 21 Z"
        fill="#FDFBF7"
        stroke="#C8A96A"
        stroke-width="1.3"
        stroke-linejoin="round"
      />
    </svg>
  `,
})
export class GorroNavidad {
  readonly svgClass = input('pointer-events-none block');
}
