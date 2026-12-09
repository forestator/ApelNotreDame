import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ProjectService } from '../../core/data/project.service';
import { TaskService } from '../../core/data/task.service';
import { toneClass } from '../../core/models/tone';
import { Loader } from '../../shared/loader/loader';
import { Modal } from '../../shared/modal/modal';
import { ProjectForm } from '../../shared/project-form/project-form';

@Component({
  selector: 'app-projects',
  imports: [DatePipe, Loader, Modal, ProjectForm, RouterLink],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Projects {
  private readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);

  protected readonly isAdmin = inject(AuthService).isAdmin;
  protected readonly adding = signal(false);
  protected readonly loading = computed(() => !this.projectService.loaded() || !this.taskService.loaded());

  protected readonly showArchived = signal(false);
  protected readonly archivedCount = computed(() => this.projectService.archived().length);

  protected readonly cards = computed(() =>
    (this.showArchived() ? this.projectService.archived() : this.projectService.active()).map((project) => ({
      project,
      count: this.taskService.tasks().filter((task) => task.projectId === project.id).length,
      tone: toneClass(project.color),
    })),
  );

  protected toggleArchived(): void {
    this.showArchived.update((shown) => !shown);
  }

  protected startAdding(): void {
    this.adding.set(true);
  }

  protected stopAdding(): void {
    this.adding.set(false);
  }
}
