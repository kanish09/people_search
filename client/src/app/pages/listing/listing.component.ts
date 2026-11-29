import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { apiError } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { WorkerService } from '../../core/worker.service';

@Component({
  selector: 'app-listing',
  imports: [ReactiveFormsModule],
  templateUrl: './listing.component.html',
})
export class ListingComponent implements OnInit {
  private readonly workers = inject(WorkerService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  readonly skills = signal<string[]>([]);
  readonly hasListing = signal(false);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly error = signal('');
  readonly notice = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    skill: ['', Validators.required],
    location: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    experienceYears: [0, [Validators.required, Validators.min(0), Validators.max(60)]],
    dailyRate: [0, [Validators.required, Validators.min(0)]],
    bio: ['', Validators.maxLength(600)],
    available: [true],
  });

  ngOnInit(): void {
    const user = this.auth.user();
    if (user) {
      this.form.patchValue({ name: user.name, phone: user.phone });
    }

    this.workers.skills().subscribe({
      next: (response) => this.skills.set(response.skills),
    });

    this.workers.mine().subscribe({
      next: (response) => {
        if (response.worker) {
          this.hasListing.set(true);
          this.form.patchValue(response.worker);
        }
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(apiError(error, 'Could not load your listing.'));
      },
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Fill in name, skill, city, phone, experience, and daily rate.');
      return;
    }
    this.submitting.set(true);
    this.error.set('');
    this.notice.set('');
    const body = this.form.getRawValue();
    const request = this.hasListing() ? this.workers.update(body) : this.workers.create(body);
    request.subscribe({
      next: (response) => {
        this.hasListing.set(true);
        this.submitting.set(false);
        this.notice.set('Listing saved.');
        this.router.navigate(['/people', response.worker._id]);
      },
      error: (error) => {
        this.submitting.set(false);
        this.error.set(apiError(error, 'Could not save the listing.'));
      },
    });
  }

  remove(): void {
    if (!confirm('Remove your listing from search?')) {
      return;
    }
    this.workers.remove().subscribe({
      next: () => {
        this.hasListing.set(false);
        this.notice.set('Listing removed.');
        const user = this.auth.user();
        this.form.reset({
          name: user?.name || '',
          skill: '',
          location: '',
          phone: user?.phone || '',
          experienceYears: 0,
          dailyRate: 0,
          bio: '',
          available: true,
        });
      },
      error: (error) => this.error.set(apiError(error, 'Could not remove the listing.')),
    });
  }
}
