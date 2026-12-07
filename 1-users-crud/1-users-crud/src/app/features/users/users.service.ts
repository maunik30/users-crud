import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { JSON_API } from '../../core/api.config';
import { User, UserInput } from './user.model';

/** Only talks to the API. No state here, the component keeps the state. */
@Injectable({ providedIn: 'root' })
export class UsersService {
  private http = inject(HttpClient);
  private url = `${JSON_API}/users`;

  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.url);
  }

  create(user: UserInput): Observable<User> {
    return this.http.post<User>(this.url, user);
  }

  update(id: number, user: UserInput): Observable<User> {
    return this.http.put<User>(`${this.url}/${id}`, user);
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/${id}`);
  }
}
