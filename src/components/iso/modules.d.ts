declare module "@/components/iso/lathe.mjs" {
  export const frameAlong: (...args: any[]) => any;
  export const frameOf: (...args: any[]) => any;
  export const lathe: (...args: any[]) => any;
  export const solidOf: (...args: any[]) => any;
  export const disc: (...args: any[]) => any;
  export const ringBand: (...args: any[]) => any;
  export const sphereOf: (...args: any[]) => any;
  export const arcOf: (...args: any[]) => any;
  export const ribsOf: (...args: any[]) => any;
  export const fillet: (...args: any[]) => any;
}

declare module "@/components/iso/tube.mjs" {
  export const tubePieces: (...args: any[]) => any[];
  export const tubeSvg: (...args: any[]) => string;
  export const runsOf: (...args: any[]) => any[];
  export const crossingsOf: (...args: any[]) => any[];
}
