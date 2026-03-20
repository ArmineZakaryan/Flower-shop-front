import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {catchError, tap} from 'rxjs/operators';
import {Category, CategoryDto} from '../model/Category';
import {SaveCategoryRequest} from '../model/save-category-request.model';

@Injectable({providedIn: 'root'})
export class CategoryService {

  private readonly apiUrl = 'http://localhost:8080/categories';

  constructor(private http: HttpClient) {
  }

  findAll(page: number = 0, size: number = 20, sortBy: string = 'name', sortOrder: string = 'asc'): Observable<Category[]> {
    return this.http.get<Category[]>(
      `${this.apiUrl}?page=${page}&size=${size}&sortBy=${sortBy}&sortOrder=${sortOrder}`
    );
  }

  findById(id: number): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/${id}`);
  }

  findByName(name: string): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/${name}`);
  }

  save(request: SaveCategoryRequest): Observable<Category> {
    console.log('Creating category request:', request);
    return this.http.post<Category>(this.apiUrl, request).pipe(
      tap(() => console.log('Category created successfully')),
      catchError(error => {
        console.error('Error creating category:', error);
        throw error;
      })
    );
  }

  update(id: number, request: SaveCategoryRequest): Observable<Category> {
    console.log('Updating category id:', id, 'with request:', request);
    return this.http.put<Category>(`${this.apiUrl}/${id}`, request).pipe(
      tap(() => console.log('Category updated successfully')),
      catchError(error => {
        console.error('Error updating category:', error);
        throw error;
      })
    );
  }

  deleteById(id: number): Observable<void> {
    console.log('Deleting category id:', id);
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => console.log('Category deleted successfully')),
      catchError(error => {
        console.error('Error deleting category:', error);
        throw error;
      })
    );
  }
}

