import {Component} from '@angular/core';
import {HeaderComponent} from '../header.component';
import {HeroComponent} from './hero/hero.component';
import {BestSellerComponent} from './bestSeller/bestSeller.component';
import {PopularCategories} from './popularCategories/popularCategories';
import {FooterComponent} from '../footer.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeaderComponent, HeroComponent, BestSellerComponent, PopularCategories, FooterComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent {
}
