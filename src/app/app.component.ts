import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ForkliftListComponent } from './component/forklift-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ForkliftListComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Справочник погрузчиков';
}
