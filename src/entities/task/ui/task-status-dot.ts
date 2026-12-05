import { Component, input } from '@angular/core';
import { StatusDot } from '@shared/ui/status-dot';
import { Tone } from '@shared/ui/tone';

import { TaskStatus } from '../model/task.model';

const TONE: Record<TaskStatus, Tone> = {
  [TaskStatus.New]: Tone.Info,
  [TaskStatus.PendingReview]: Tone.Warning,
  [TaskStatus.Completed]: Tone.Success,
};

/** A task status as a coloured dot and its name. */
@Component({
  selector: 'app-task-status-dot',
  imports: [StatusDot],
  templateUrl: './task-status-dot.html',
})
export class TaskStatusDot {
  readonly status = input.required<TaskStatus>();
  protected readonly tone = TONE;
}
