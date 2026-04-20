import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { DowntimeModalComponent } from './downtime-modal.component';
import { Forklift } from '../models/forklift.model';
import { Downtime } from '../models/downtime.model';
import { ForkliftService } from '../services/forklift.service';

@Component({
  selector: 'app-forklift-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatInputModule
  ],
  templateUrl: './forklift-list.component.html'
})
export class ForkliftListComponent implements OnInit {
  searchNumber = '';

  forklifts: Forklift[] = [];
  displayedColumns: string[] = ['id', 'brand', 'number', 'capacity', 'isActive', 'modifiedDate', 'modifiedUser', 'rowActions'];

  selectedForkliftId: number | null = null;

  get selectedForklift(): Forklift | undefined {
    return this.forklifts.find(f => f.id === this.selectedForkliftId);
  }
  get selectedDowntimes(): Downtime[] {
    return this.downtimes;
  }

  selectedDowntimeId: number | null = null;
  downtimes: Downtime[] = [];

  editRowKey: number | 'new' | null = null;
  editModel: Forklift = { brand: '', number: '', capacity: 0, isActive: true };

  constructor(private dialog: MatDialog, private api: ForkliftService) {}

  ngOnInit(): void {
    this.loadForklifts();
  }

  private loadForklifts(): void {
    const q = this.searchNumber.trim();
    this.api.getForklifts(q || undefined).subscribe({
      next: (items) => {
        this.forklifts = items ?? [];
        if (this.editRowKey !== null) {
          this.cancelEdit(false);
        }
        if (this.forklifts.length === 0) {
          this.selectedForkliftId = null;
          this.selectedDowntimeId = null;
          this.downtimes = [];
          return;
        }
        if (this.selectedForkliftId == null || !this.forklifts.some(f => f.id === this.selectedForkliftId)) {
          this.selectedForkliftId = this.forklifts[0].id ?? null;
          this.selectedDowntimeId = null;
        }
        if (this.selectedForkliftId != null) {
          this.loadDowntimes(this.selectedForkliftId);
        }
      },
      error: (e) => alert(`Ошибка загрузки погрузчиков: ${e?.message ?? e}`)
    });
  }

  private loadDowntimes(forkliftId: number): void {
    this.api.getDowntimes(forkliftId).subscribe({
      next: (items) => {
        this.downtimes = (items ?? []).slice().sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''));
        if (this.selectedDowntimeId != null && !this.downtimes.some(d => d.id === this.selectedDowntimeId)) {
          this.selectedDowntimeId = null;
        }
      },
      error: (e) => alert(`Ошибка загрузки простоев: ${e?.message ?? e}`)
    });
  }

  onSearch(): void {
    this.loadForklifts();
  }

  resetFilter(): void {
    this.searchNumber = '';
    this.loadForklifts();
  }

  selectForklift(row: Forklift): void {
    const id = row.id ?? null;
    this.selectedForkliftId = id;
    this.selectedDowntimeId = null;
    this.downtimes = [];
    if (id != null) this.loadDowntimes(id);
  }

  addForklift(): void {
    if (this.editRowKey !== null) this.cancelEdit();

    // добавляем временную строку в таблицу для ввода (как в ТЗ)
    const draft: Forklift = { brand: '', number: '', capacity: 0, isActive: true };
    this.forklifts = [draft, ...this.forklifts];

    this.editRowKey = 'new';
    this.editModel = { ...draft };
    this.selectedForkliftId = null;
    this.selectedDowntimeId = null;
    this.downtimes = [];
  }

  beginEdit(row: Forklift): void {
    if (!row.id) return;
    if (this.editRowKey !== null) this.cancelEdit();
    this.editRowKey = row.id;
    this.editModel = {
      id: row.id,
      brand: row.brand,
      number: row.number,
      capacity: row.capacity,
      isActive: row.isActive
    };
  }

  isRowEditing(row: Forklift): boolean {
    if (this.editRowKey === 'new') return !row.id;
    return row.id != null && row.id === this.editRowKey;
  }

  onActiveToggle(_row: Forklift, ev: Event): void {
    const target = ev.target as HTMLInputElement | null;
    if (!target) return;
    this.editModel = { ...this.editModel, isActive: target.checked };
  }

  confirmEdit(): void {
    const payload: Forklift = {
      brand: (this.editModel.brand ?? '').trim(),
      number: (this.editModel.number ?? '').trim(),
      capacity: this.editModel.capacity,
      isActive: !!this.editModel.isActive
    };

    if (!payload.brand || !payload.number) {
      alert('Марка и номер — обязательные поля.');
      return;
    }

    const req$ = this.editRowKey === 'new'
      ? this.api.createForklift(payload)
      : (this.editModel.id ? this.api.updateForklift(this.editModel.id, payload) : null);

    if (!req$) return;

    req$.subscribe({
      next: () => {
        this.cancelEdit(false);
        this.loadForklifts();
      },
      error: (e) => alert(`Ошибка сохранения: ${e?.error ?? e?.message ?? e}`)
    });
  }

  cancelEdit(showConfirm = true): void {
    if (showConfirm && !confirm('Не сохранять внесенные изменения? Вы уверены?')) return;

    // если отменяем "новую" строку — удаляем её из таблицы
    if (this.editRowKey === 'new') {
      const first = this.forklifts[0];
      if (first && !first.id) {
        this.forklifts = this.forklifts.slice(1);
      }
    }

    this.editRowKey = null;
    this.editModel = { brand: '', number: '', capacity: 0, isActive: true };
  }

  deleteSelectedForklift(): void {
    const f = this.selectedForklift;
    if (!f) return;
    if (!confirm('Удалить погрузчик? Вы уверены?')) return;
    if (!f.id) {
      this.forklifts = this.forklifts.filter(x => x !== f);
      return;
    }

    this.api.deleteForklift(f.id).subscribe({
      next: () => this.loadForklifts(),
      error: async (e) => {
        // back возвращает 403 + текст ошибки если есть простои
        const msg = (e?.error && typeof e.error === 'string') ? e.error : (e?.message ?? e);
        alert(msg);
      }
    });
  }

  addDowntime(): void {
    const forklift = this.selectedForklift;
    if (!forklift?.id) return;

    const dialogRef = this.dialog.open(DowntimeModalComponent, {
      width: '520px',
      data: { mode: 'add' as const }
    });

    dialogRef.afterClosed().subscribe((result?: Downtime) => {
      if (!result) return;
      this.api.createDowntime(forklift.id!, result).subscribe({
        next: (created) => {
          this.loadDowntimes(forklift.id!);
          this.selectedDowntimeId = created.id ?? null;
        },
        error: (e) => alert(`Ошибка добавления простоя: ${e?.error ?? e?.message ?? e}`)
      });
    });
  }

  editSelectedDowntime(): void {
    const forklift = this.selectedForklift;
    if (!forklift?.id || this.selectedDowntimeId == null) return;
    const item = this.downtimes.find(x => x.id === this.selectedDowntimeId);
    if (!item) return;

    const dialogRef = this.dialog.open(DowntimeModalComponent, {
      width: '520px',
      data: { mode: 'edit' as const, downtime: item }
    });

    dialogRef.afterClosed().subscribe((result?: Downtime) => {
      if (!result) return;
      if (!item.id) return;
      this.api.updateDowntime(item.id, result).subscribe({
        next: () => this.loadDowntimes(forklift.id!),
        error: (e) => alert(`Ошибка изменения простоя: ${e?.error ?? e?.message ?? e}`)
      });
    });
  }

  deleteSelectedDowntime(): void {
    const forklift = this.selectedForklift;
    if (!forklift?.id || this.selectedDowntimeId == null) return;
    if (!confirm('Удалить информацию о простое? Вы уверены?')) return;
    const id = this.selectedDowntimeId;
    this.api.deleteDowntime(id).subscribe({
      next: () => {
        this.selectedDowntimeId = null;
        this.loadDowntimes(forklift.id!);
      },
      error: (e) => alert(`Ошибка удаления простоя: ${e?.error ?? e?.message ?? e}`)
    });
  }

  selectDowntime(row: Downtime): void {
    this.selectedDowntimeId = row.id ?? null;
  }

  trackById(_: number, item: { id?: number }): number | undefined {
    return item.id;
  }
}
