import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { apiError } from '../../core/api-error';
import { WorkerProfile } from '../../core/models';
import { WorkerService } from '../../core/worker.service';

@Component({
  selector: 'app-person',
  imports: [RouterLink, DecimalPipe, DatePipe],
  templateUrl: './person.component.html',
})
export class PersonComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly workers = inject(WorkerService);

  readonly worker = signal<WorkerProfile | null>(null);
  readonly error = signal('');
  readonly loading = signal(true);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') || '';
    this.workers.get(id).subscribe({
      next: (response) => {
        this.worker.set(response.worker);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(apiError(error, 'This person could not be found.'));
      },
    });
  }
}
