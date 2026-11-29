import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { apiError } from '../../core/api-error';
import { WorkerProfile } from '../../core/models';
import { WorkerService } from '../../core/worker.service';
import { WorkerCardComponent } from '../../shared/worker-card.component';

@Component({
  selector: 'app-home',
  imports: [ReactiveFormsModule, RouterLink, WorkerCardComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
  private readonly workers = inject(WorkerService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  readonly skills = signal<string[]>([]);
  readonly featured = signal<WorkerProfile[]>([]);
  readonly error = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    skill: [''],
    location: [''],
    q: [''],
  });

  readonly places = ['Chennai', 'Bengaluru', 'Hyderabad', 'Kochi', 'Pune', 'Coimbatore', 'Jaipur'];

  ngOnInit(): void {
    this.workers.skills().subscribe({
      next: (response) => this.skills.set(response.skills),
      error: (error) => this.error.set(apiError(error, 'The directory is not reachable.')),
    });

    this.workers.search({ available: 'true', page: 1 }).subscribe({
      next: (response) => this.featured.set(response.workers.slice(0, 6)),
      error: () => this.featured.set([]),
    });
  }

  search(): void {
    const { skill, location, q } = this.form.getRawValue();
    this.router.navigate(['/search'], {
      queryParams: {
        skill: skill || null,
        location: location || null,
        q: q || null,
      },
    });
  }

  searchSkill(skill: string): void {
    this.router.navigate(['/search'], { queryParams: { skill } });
  }

  searchPlace(location: string): void {
    this.router.navigate(['/search'], { queryParams: { location } });
  }
}
