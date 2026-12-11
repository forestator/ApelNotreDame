import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskService } from '../../core/data/task.service';
import { uniqueId } from '../../core/utils/unique-id';

/** Inscrit en un geste une personne extérieure à l'APEL (pas de compte, pas de validation d'admin). */
@Component({
  selector: 'app-guest-adder',
  imports: [ReactiveFormsModule],
  templateUrl: './guest-adder.html',
  styleUrl: './guest-adder.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuestAdder {
  private readonly taskService = inject(TaskService);

  readonly taskId = input.required<string>();
  readonly taskTitle = input('');

  protected readonly inputId = uniqueId('guest-name');
  protected readonly open = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(60)]],
  });

  protected toggle(): void {
    this.open.update((isOpen) => !isOpen);
    this.error.set(null);
  }

  protected async submit(): Promise<void> {
    const name = this.form.controls.name.value.trim();
    if (!name || this.busy()) return;
    this.error.set(null);
    this.busy.set(true);
    try {
      await this.taskService.addGuest(this.taskId(), name);
      this.form.reset();
      this.open.set(false);
    } catch {
      this.error.set("L'invité n'a pas pu être ajouté. Vérifiez votre connexion et réessayez.");
    } finally {
      this.busy.set(false);
    }
  }
}
