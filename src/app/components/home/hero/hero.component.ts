import {AfterViewInit, Component, ElementRef, OnDestroy, ViewChild} from '@angular/core';
import {RouterModule} from '@angular/router';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterModule],
  templateUrl: 'hero.component.html',
  styleUrls: ['hero.component.css']
})
export class HeroComponent implements AfterViewInit, OnDestroy {

  @ViewChild('track') track!: ElementRef<HTMLDivElement>;

  index = 0;
  slidesCount = 0;
  private intervalId: number | undefined;

  ngAfterViewInit(): void {
    const trackEl = this.track.nativeElement;
    const slides = Array.from(trackEl.children) as HTMLElement[];
    this.slidesCount = slides.length;

    if (this.slidesCount <= 1) return;

    this.intervalId = window.setInterval(() => {
      this.index = (this.index + 1) % this.slidesCount;

      trackEl.style.transform = `translateX(-${this.index * 100}%)`;

      slides.forEach((slide, i) => {
        slide.classList.remove('active');

        void slide.offsetWidth;

        if (i === this.index) {
          slide.classList.add('active');
        }
      });

    }, 4000);
  }

  ngOnDestroy(): void {
    if (this.intervalId !== undefined) {
      window.clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
  }
}
