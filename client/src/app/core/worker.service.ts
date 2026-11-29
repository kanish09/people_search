import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ListingInput, WorkerProfile, WorkerSearchResult } from './models';

export interface SearchFilters {
  skill?: string;
  location?: string;
  q?: string;
  available?: string;
  page?: number;
}

@Injectable({ providedIn: 'root' })
export class WorkerService {
  private readonly http = inject(HttpClient);

  skills() {
    return this.http.get<{ skills: string[] }>('/api/workers/skills');
  }

  search(filters: SearchFilters) {
    let params = new HttpParams();
    if (filters.skill) params = params.set('skill', filters.skill);
    if (filters.location) params = params.set('location', filters.location);
    if (filters.q) params = params.set('q', filters.q);
    if (filters.available) params = params.set('available', filters.available);
    if (filters.page) params = params.set('page', String(filters.page));
    return this.http.get<WorkerSearchResult>('/api/workers', { params });
  }

  get(id: string) {
    return this.http.get<{ worker: WorkerProfile }>(`/api/workers/${id}`);
  }

  mine() {
    return this.http.get<{ worker: WorkerProfile | null }>('/api/workers/me');
  }

  create(body: ListingInput) {
    return this.http.post<{ worker: WorkerProfile }>('/api/workers', body);
  }

  update(body: ListingInput) {
    return this.http.put<{ worker: WorkerProfile }>('/api/workers/me', body);
  }

  remove() {
    return this.http.delete<{ message: string }>('/api/workers/me');
  }
}
