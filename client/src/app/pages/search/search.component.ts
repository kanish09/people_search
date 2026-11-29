import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { apiError } from '../../core/api-error';
import { WorkerProfile } from '../../core/models';
import { WorkerService } from '../../core/worker.service';
import { WorkerCardComponent } from '../../shared/worker-card.component';

@Component({
  selector: 'app-search',
  imports: [ReactiveFormsModule, WorkerCardComponent],
  templateUrl: './search.component.html',
})
export class SearchComponent implements OnInit, OnDestroy {
  private readonly workers = inject(WorkerService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  private sub?: Subscription;

  readonly skills = signal<string[]>([]);
  readonly results = signal<WorkerProfile[]>([]);
  readonly total = signal(0);
  readonly page = signal(1);
  readonly pages = signal(1);
  readonly loading = signal(true);
  readonly error = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    skill: [''],
    location: [''],
    q: [''],
    available: [''],
  });

  ngOnInit(): void {
    this.workers.skills().subscribe({
      next: (response) => this.skills.set(response.skills),
    });

    this.sub = this.route.queryParamMap.subscribe((params) => {
      this.form.patchValue({
        skill: params.get('skill') || '',
        location: params.get('location') || '',
        q: params.get('q') || '',
        available: params.get('available') || '',
      });
      this.load(Number(params.get('page') || 1));
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  apply(): void {
    const value = this.form.getRawValue();
    this.router.navigate(['/search'], {
      queryParams: {
        skill: value.skill || null,
        location: value.location || null,
        q: value.q || null,
        available: value.available || null,
        page: null,
      },
    });
  }

  clear(): void {
    this.router.navigate(['/search']);
  }

  goTo(page: number): void {
    this.router.navigate(['/search'], {
      queryParams: { page: page > 1 ? page : null },
      queryParamsHandling: 'merge',
    });
  }

  private load(page: number): void {
    const value = this.form.getRawValue();
    this.loading.set(true);
    this.error.set('');
    this.workers
      .search({
        skill: value.skill,
        location: value.location,
        q: value.q,
        available: value.available,
        page,
      })
      .subscribe({
        next: (response) => {
          this.results.set(response.workers);
          this.total.set(response.total);
          this.page.set(response.page);
          this.pages.set(response.pages);
          this.loading.set(false);
        },
        error: (error) => {
          this.results.set([]);
          this.total.set(0);
          this.loading.set(false);
          this.error.set(apiError(error, 'Search failed. Is the API running?'));
        },
      });
  }
}
