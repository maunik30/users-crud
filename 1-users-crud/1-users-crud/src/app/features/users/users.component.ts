import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, of } from 'rxjs';

import { errorMessage } from '../../core/error.util';
import { User } from './user.model';
import { UsersService } from './users.service';

type FieldName = 'name' | 'email' | 'phone';

@Component({
  selector: 'app-users',
  imports: [ReactiveFormsModule],
  templateUrl: './users.component.html',
})
export class UsersComponent implements OnInit {
  private service = inject(UsersService);
  private fb = inject(NonNullableFormBuilder);

  // ---- state (signals) ----
  users = signal<User[]>([]);
  loading = signal(false);
  saving = signal(false);
  error = signal('');
  search = signal('');
  formOpen = signal(false);
  editingId = signal<number | null>(null); // null = add mode, number = edit mode

  // ---- derived state ----
  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.users();
    return this.users().filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    );
  });

  // ---- form ----
  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s().x]{7,}$/)]],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.service.getAll().subscribe({
      next: (list) => {
        this.users.set(list);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorMessage(e, 'Could not load users.'));
        this.loading.set(false);
      },
    });
  }

  startAdd(): void {
    this.editingId.set(null);
    this.form.reset();
    this.formOpen.set(true);
  }

  startEdit(user: User): void {
    this.editingId.set(user.id);
    this.form.patchValue({ name: user.name, email: user.email, phone: user.phone });
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editingId.set(null);
    this.saving.set(false);
    this.form.reset();
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // show every error at once
      return;
    }
    const value = this.form.getRawValue();
    const id = this.editingId();
    this.saving.set(true);
    this.error.set('');

    if (id === null) {
      // CREATE
      this.service.create(value).subscribe({
        next: (created) => {
          // JSONPlaceholder always answers id 11, so give our own unique id
          const user: User = { ...created, ...value, id: this.nextLocalId() };
          this.users.update((list) => [user, ...list]);
          this.closeForm();
        },
        error: (e) => this.fail(e, 'Could not add the user.'),
      });
      return;
    }

    // UPDATE
    this.request(id, this.service.update(id, value)).subscribe({
      next: () => {
        this.users.update((list) => list.map((u) => (u.id === id ? { ...u, ...value } : u)));
        this.closeForm();
      },
      error: (e) => this.fail(e, 'Could not update the user.'),
    });
  }

  remove(user: User): void {
    if (!confirm(`Delete ${user.name}?`)) return;
    this.error.set('');
    this.request(user.id, this.service.remove(user.id)).subscribe({
      next: () => this.users.update((list) => list.filter((u) => u.id !== user.id)),
      error: (e) => this.error.set(errorMessage(e, 'Could not delete the user.')),
    });
  }

  /** Message for one field, or '' when it is fine (shown only after the user touched it). */
  errorOf(name: FieldName): string {
    const c = this.form.controls[name];
    if (!(c.invalid && (c.touched || c.dirty))) return '';
    if (c.hasError('required')) return 'This field is required';
    if (c.hasError('minlength')) return 'Too short (minimum 3 characters)';
    if (c.hasError('email')) return 'Enter a valid email';
    if (c.hasError('pattern')) return 'Enter a valid phone number';
    return 'Invalid value';
  }

  // The fake API only knows users 1 to 10. Users we added locally have bigger ids,
  // so for them we skip the network call. With a real API remove this helper.
  private request<T>(id: number, real$: Observable<T>): Observable<T | null> {
    return id <= 10 ? real$ : of(null);
  }

  private nextLocalId(): number {
    return Math.max(10, ...this.users().map((u) => u.id)) + 1;
  }

  private fail(e: unknown, fallback: string): void {
    this.saving.set(false);
    this.error.set(errorMessage(e, fallback));
  }
}
