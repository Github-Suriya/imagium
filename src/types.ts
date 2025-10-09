export interface ImagiumOptions {
  autoPlay?: boolean;
  autoPlayDelay?: number;
  loop?: boolean;
  showDots?: boolean;
  showArrows?: boolean;
  transitionDuration?: number;
  dragEnabled?: boolean;
  infinite?: boolean;
  pauseOnHover?: boolean;
}

export interface ImagiumSlide {
  element: HTMLElement;
  index: number;
}