import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, tap} from 'rxjs';
import {Favorite} from '../model/Favorite';
import {SaveFavoriteRequest} from '../model/save-favorite-request.model';


@Injectable({
  providedIn: 'root'
})

export class FavoriteService {
  private readonly apiUrl = 'http://localhost:8080/favorites';

  constructor(private readonly http: HttpClient) {
  }

  getMyFavorites(): Observable<Favorite[]> {
    console.log('FavoriteService: Fetching favorites...');
    return this.http.get<Favorite[]>(this.apiUrl).pipe(
      tap({
        next: (favorites) => console.log('FavoriteService: Favorites loaded:', favorites),
        error: (error: any) => console.error('FavoriteService: Error loading favorites:', error)
      })
    );
  }

  addToFavorite(productId: number): Observable<Favorite> {
    console.log('FavoriteService: Adding favorite for product:', productId);
    const request: SaveFavoriteRequest = {
      productId: productId
    };
    return this.http.post<Favorite>(this.apiUrl, request).pipe(
      tap({
        next: (favorite) => console.log('FavoriteService: Favorite added:', favorite),
        error: (error: any) => console.error('FavoriteService: Error adding favorite:', error)
      })
    );
  }

  removeFavorite(favoriteId: number): Observable<void> {
    console.log('FavoriteService: Removing favorite item:', favoriteId);

    const url = `${this.apiUrl}/${favoriteId}`;
    console.log('FavoriteService: DELETE URL:', url);

    return this.http.delete<void>(url).pipe(
      tap({
        next: () => console.log('FavoriteService: Favorite removed successfully'),
        error: (error: any) => {
          console.error('FavoriteService: Error removing favorite:', error);
          console.error('FavoriteService: Error status:', error.status);
          console.error('FavoriteService: Error details:', error.error);
        }
      })
    );
  }
}
