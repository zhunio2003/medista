import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {LoginRequest} from '../models/login-request';
import { LoginResponse } from "../models/login-response";
import {Observable} from 'rxjs';

@Injectable({ providedIn: 'root'})
export class AuthService {

  private readonly http = inject(HttpClient);

  login(credentials: LoginRequest): Observable<LoginResponse>{
    return this.http.post<LoginResponse>('/api/v1/auth/login', credentials);
  }

}
