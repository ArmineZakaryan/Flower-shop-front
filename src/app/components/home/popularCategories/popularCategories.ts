import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';

@Component({
  selector: 'app-popular-categories',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './popularCategories.html',
  styleUrls: ['./popularCategories.css']
})
export class PopularCategories {

  categories = [
    {
      title: 'House Plants',
      image: 'housePlant.png',
      type: 'horizontal'
    },
    {
      title: 'Best Sellers',
      image: 'best.webp',
      type: 'horizontal'
    },
    {
      title: 'Wedding',
      image: 'wedding.jpg',
      type: 'vertical'
    },
    {
      title: 'Valentine',
      image: 'valentine.jpg',
      type: 'vertical'
    }
  ];
}
