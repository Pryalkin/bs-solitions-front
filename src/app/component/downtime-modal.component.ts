import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Downtime } from '../models/downtime.model';

@Component({
  selector: 'app-downtime-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule
  ],
  template: `
    <h2 mat-dialog-title>{{ mode === 'edit' ? 'Изменить простой' : 'Добавить простой' }}</h2>
    <mat-dialog-content>
      <mat-form-field style="width: 100%;">
        <mat-label>Дата и время начала</mat-label>
        <input matInput type="datetime-local" [(ngModel)]="downtime.startDate">
      </mat-form-field>

      <mat-form-field style="width: 100%; margin-top: 10px;">
        <mat-label>Дата и время окончания</mat-label>
        <input matInput type="datetime-local" [(ngModel)]="downtime.endDate">
      </mat-form-field>

      <mat-form-field style="width: 100%; margin-top: 10px;">
        <mat-label>Описание проблемы</mat-label>
        <textarea matInput [(ngModel)]="downtime.description" rows="3"></textarea>
      </mat-form-field>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Отмена</button>
      <button mat-button color="primary" (click)="onSubmit()">Сохранить</button>
    </mat-dialog-actions>
  `
})
export class DowntimeModalComponent {
  mode: 'add' | 'edit' = 'add';
  downtime: Downtime = { startDate: '', description: '' };

  constructor(
    public dialogRef: MatDialogRef<DowntimeModalComponent>,
    @Inject(MAT_DIALOG_DATA) data?: { mode?: 'add' | 'edit'; downtime?: Downtime }
  ) {
    this.mode = data?.mode ?? 'add';
    const incoming = data?.downtime;
    this.downtime = incoming
      ? {
          ...incoming,
          startDate: this.normalizeDatetimeLocal(incoming.startDate),
          endDate: incoming.endDate ? this.normalizeDatetimeLocal(incoming.endDate) : undefined
        }
      : { startDate: this.toDatetimeLocal(new Date()), description: '' };
  }

  onSubmit(): void {
    if (!this.downtime.startDate) {
      alert('Дата и время начала — обязательное поле.');
      return;
    }

    this.dialogRef.close({
      ...this.downtime,
      endDate: this.downtime.endDate || undefined
    } satisfies Downtime);
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  private toDatetimeLocal(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    const yyyy = d.getFullYear();
    const mm = pad(d.getMonth() + 1);
    const dd = pad(d.getDate());
    const hh = pad(d.getHours());
    const mi = pad(d.getMinutes());
    return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
  }

  private normalizeDatetimeLocal(value: string): string {
    // back может прислать ISO с секундами/миллисекундами, а input datetime-local ожидает YYYY-MM-DDTHH:mm
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return this.toDatetimeLocal(d);
  }
}
