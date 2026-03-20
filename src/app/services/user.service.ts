import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { UpdateUserRequest } from '../model/update-user-request.model';
import { User } from '../model/User';
import { LoginUser } from '../model/login-user.model';
import { SaveUserRequest } from '../model/save-user-request.model';
import { UserAuthResponse } from '../model/user-auth-response.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly apiUrl = 'http://localhost:8080/users';

  constructor(private http: HttpClient) {
  }

  registerUser(request: SaveUserRequest): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/register`, request);
  }


  updateUser(id: number, request: UpdateUserRequest): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}`, request);
  }

  login(request: LoginUser): Observable<UserAuthResponse> {
    return this.http.post<UserAuthResponse>(`${this.apiUrl}/login`, request);
  }


  getAllUsers(sort?: string): Observable<User[]> {
    return this.http.get<any>(this.apiUrl, {
      params: sort ? { sort } : {}
    }).pipe(
      map((response: any) => {
        console.log('🔍 Normalizing users response:', response);

        if (Array.isArray(response)) {
          return response as User[];
        }

        if (response && Array.isArray(response.content)) {
          return response.content as User[];
        }

        if (response && Array.isArray(response.users)) {
          return response.users as User[];
        }

        console.warn('Unexpected users response shape, returning empty list:', response);
        return [] as User[];
      })
    );
  }

  findById(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${id}`);
  }

  findByEmail(email: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/email/${email}`);
  }


  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
