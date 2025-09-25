import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar.component';

@Component({
  selector: 'app-main-layout',
  standalone: false,
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent {
  @ViewChild(SidebarComponent) sidebar!: SidebarComponent;

  isSidebarCollapsed = false;

  constructor() {}

  toggleMobileSidebar() {
    this.sidebar.toggleMobileSidebar();
  }

  onSidebarCollapsedChange(isCollapsed: boolean) {
    this.isSidebarCollapsed = isCollapsed;
  }
}
