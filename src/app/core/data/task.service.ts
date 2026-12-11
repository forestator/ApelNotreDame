import { inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  addDoc,
  collection,
  collectionData,
  deleteDoc,
  deleteField,
  doc,
  Firestore,
  query,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { Observable, tap } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { NewTask, Task } from '../models/task';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(AuthService);
  private readonly collectionRef = collection(this.firestore, 'tasks');

  // Les volumes d'une APEL restent faibles : on écoute tout et on filtre côté client.
  // Faux tant que la première réponse de Firestore n'est pas arrivée : permet d'afficher un loader plutôt qu'une liste vide.
  readonly loaded = signal(false);

  readonly tasks = toSignal(
    this.auth.whenApproved(
      () =>
        (collectionData(this.collectionRef, { idField: 'id' }) as Observable<Task[]>).pipe(
          tap(() => this.loaded.set(true)),
        ),
      [],
    ),
    { initialValue: [] },
  );

  forProject$(projectId: string): Observable<Task[]> {
    return this.auth.whenApproved(
      () =>
        collectionData(query(this.collectionRef, where('projectId', '==', projectId)), {
          idField: 'id',
        }) as Observable<Task[]>,
      [],
    );
  }

  async add(task: NewTask): Promise<void> {
    await addDoc(this.collectionRef, task);
  }

  update(taskId: string, changes: Partial<NewTask>): Promise<void> {
    return updateDoc(doc(this.firestore, `tasks/${taskId}`), changes);
  }

  register(taskId: string, member: { uid: string; displayName: string }): Promise<void> {
    return updateDoc(doc(this.firestore, `tasks/${taskId}`), { [`participants.${member.uid}`]: member.displayName });
  }

  unregister(taskId: string, uid: string): Promise<void> {
    return updateDoc(doc(this.firestore, `tasks/${taskId}`), { [`participants.${uid}`]: deleteField() });
  }

  addGuest(taskId: string, name: string): Promise<void> {
    return updateDoc(doc(this.firestore, `tasks/${taskId}`), { [`guests.${crypto.randomUUID()}`]: name });
  }

  removeGuest(taskId: string, guestId: string): Promise<void> {
    return updateDoc(doc(this.firestore, `tasks/${taskId}`), { [`guests.${guestId}`]: deleteField() });
  }

  remove(taskId: string): Promise<void> {
    return deleteDoc(doc(this.firestore, `tasks/${taskId}`));
  }
}
