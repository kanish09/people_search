import { DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WorkerProfile } from '../core/models';

@Component({
  selector: 'app-worker-card',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './worker-card.component.html',
})
export class WorkerCardComponent {
  @Input({ required: true }) worker!: WorkerProfile;
}
