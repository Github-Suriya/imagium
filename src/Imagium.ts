import { ImagiumOptions } from './types';

export class Imagium {
  private container: HTMLElement;
  private slides: HTMLElement[];
  private currentIndex: number = 0;
  private isDragging: boolean = false;
  private startX: number = 0;
  private currentX: number = 0;
  private autoPlayTimer?: number;
  private options: Required<ImagiumOptions>;

  constructor(container: HTMLElement, options: ImagiumOptions = {}) {
    this.container = container;
    this.slides = Array.from(container.children) as HTMLElement[];
    
    this.options = {
      autoPlay: options.autoPlay ?? true,
      autoPlayDelay: options.autoPlayDelay ?? 3000,
      loop: options.loop ?? true,
      showDots: options.showDots ?? true,
      showArrows: options.showArrows ?? true,
      transitionDuration: options.transitionDuration ?? 300,
      dragEnabled: options.dragEnabled ?? true,
      infinite: options.infinite ?? false,
      pauseOnHover: options.pauseOnHover ?? true,
    };

    this.init();
  }

  private init(): void {
    this.setupStyles();
    this.setupSlides();
    
    if (this.options.showArrows) this.createArrows();
    if (this.options.showDots) this.createDots();
    if (this.options.dragEnabled) this.enableDrag();
    if (this.options.autoPlay) this.startAutoPlay();
    
    this.setupEventListeners();
    this.goToSlide(0);
  }

  private setupStyles(): void {
    this.container.style.position = 'relative';
    this.container.style.overflow = 'hidden';
    this.container.style.width = '100%';
    
    this.slides.forEach(slide => {
      slide.style.transition = `transform ${this.options.transitionDuration}ms ease`;
      slide.style.width = '100%';
      slide.style.flexShrink = '0';
    });
  }

  private setupSlides(): void {
    this.container.style.display = 'flex';
  }

  private createArrows(): void {
    const prevArrow = document.createElement('button');
    const nextArrow = document.createElement('button');
    
    prevArrow.innerHTML = '‹';
    nextArrow.innerHTML = '›';
    
    prevArrow.className = 'imagium-arrow imagium-arrow-prev';
    nextArrow.className = 'imagium-arrow imagium-arrow-next';
    
    prevArrow.addEventListener('click', () => this.prev());
    nextArrow.addEventListener('click', () => this.next());
    
    this.container.appendChild(prevArrow);
    this.container.appendChild(nextArrow);
  }

  private createDots(): void {
    const dotsContainer = document.createElement('div');
    dotsContainer.className = 'imagium-dots';
    
    this.slides.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.className = 'imagium-dot';
      if (index === 0) dot.classList.add('active');
      
      dot.addEventListener('click', () => this.goToSlide(index));
      dotsContainer.appendChild(dot);
    });
    
    this.container.appendChild(dotsContainer);
  }

  private enableDrag(): void {
    this.container.addEventListener('mousedown', this.handleDragStart);
    this.container.addEventListener('touchstart', this.handleDragStart);
    
    document.addEventListener('mousemove', this.handleDragMove);
    document.addEventListener('touchmove', this.handleDragMove);
    
    document.addEventListener('mouseup', this.handleDragEnd);
    document.addEventListener('touchend', this.handleDragEnd);
  }

  private handleDragStart = (e: MouseEvent | TouchEvent): void => {
    this.isDragging = true;
    this.startX = this.getClientX(e);
    this.container.style.cursor = 'grabbing';
  };

  private handleDragMove = (e: MouseEvent | TouchEvent): void => {
    if (!this.isDragging) return;
    
    this.currentX = this.getClientX(e);
    const diff = this.startX - this.currentX;
    
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        this.next();
      } else {
        this.prev();
      }
      this.handleDragEnd();
    }
  };

  private handleDragEnd = (): void => {
    this.isDragging = false;
    this.container.style.cursor = 'grab';
  };

  private getClientX(e: MouseEvent | TouchEvent): number {
    return 'touches' in e ? e.touches[0].clientX : e.clientX;
  }

  private startAutoPlay(): void {
    this.stopAutoPlay();
    
    this.autoPlayTimer = window.setInterval(() => {
      this.next();
    }, this.options.autoPlayDelay);
  }

  private stopAutoPlay(): void {
    if (this.autoPlayTimer) {
      clearInterval(this.autoPlayTimer);
    }
  }

  private setupEventListeners(): void {
    if (this.options.pauseOnHover) {
      this.container.addEventListener('mouseenter', () => this.stopAutoPlay());
      this.container.addEventListener('mouseleave', () => {
        if (this.options.autoPlay) this.startAutoPlay();
      });
    }
  }

  public next(): void {
    let nextIndex = this.currentIndex + 1;
    
    if (nextIndex >= this.slides.length) {
      nextIndex = this.options.loop ? 0 : this.slides.length - 1;
    }
    
    this.goToSlide(nextIndex);
  }

  public prev(): void {
    let prevIndex = this.currentIndex - 1;
    
    if (prevIndex < 0) {
      prevIndex = this.options.loop ? this.slides.length - 1 : 0;
    }
    
    this.goToSlide(prevIndex);
  }

  public goToSlide(index: number): void {
    if (index < 0 || index >= this.slides.length) return;
    
    this.currentIndex = index;
    const translateX = -index * 100;
    
    this.slides.forEach(slide => {
      slide.style.transform = `translateX(${translateX}%)`;
    });
    
    this.updateDots();
    this.onSlideChange();
  }

  private updateDots(): void {
    const dots = this.container.querySelectorAll('.imagium-dot');
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === this.currentIndex);
    });
  }

  private onSlideChange(): void {
    // Emit custom event
    const event = new CustomEvent('slideChange', {
      detail: { currentIndex: this.currentIndex }
    });
    this.container.dispatchEvent(event);
  }

  public destroy(): void {
    this.stopAutoPlay();
    // Clean up event listeners and DOM changes
  }
}