import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, moveItemInArray, transferArrayItem, DragDropModule } from '@angular/cdk/drag-drop';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { Task, User } from '../../models/task.model';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.css'
})
export class TasksComponent implements OnInit {
  currentUser: User | null = null;
  tasks: Task[] = [];
  filteredTasks: Task[] = [];

  // Kanban board columns
  todoTasks: Task[] = [];
  inProgressTasks: Task[] = [];
  doneTasks: Task[] = [];

  // Filter and search
  searchTerm = '';
  selectedStatus: Task['status'] | 'all' = 'all';
  selectedCategory: Task['category'] | 'all' = 'all';
  selectedPriority: Task['priority'] | 'all' = 'all';

  // View modes
  viewMode: 'kanban' | 'list' | 'chart' = 'kanban';

  // Modal states
  showCreateModal = false;
  showEditModal = false;
  showDetailsModal = false;
  showDeleteModal = false;
  editingTask: Task | null = null;
  viewingTask: Task | undefined = undefined;
  deletingTask: Task | null = null;

  // New task form
  newTask: Partial<Task> = {
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    category: 'work'
  };

  constructor(
    private taskService: TaskService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    this.taskService.tasks$.subscribe(tasks => {
      this.tasks = tasks;
      this.applyFilters();
    });
  }

  applyFilters() {
    this.filteredTasks = this.tasks.filter(task => {
      const matchesSearch = !this.searchTerm ||
        task.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesStatus = this.selectedStatus === 'all' || task.status === this.selectedStatus;
      const matchesCategory = this.selectedCategory === 'all' || task.category === this.selectedCategory;
      const matchesPriority = this.selectedPriority === 'all' || task.priority === this.selectedPriority;

      return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
    });

    // Update Kanban columns
    this.updateKanbanColumns();
  }

  updateKanbanColumns() {
    this.todoTasks = this.filteredTasks.filter(task => task.status === 'todo');
    this.inProgressTasks = this.filteredTasks.filter(task => task.status === 'in-progress');
    this.doneTasks = this.filteredTasks.filter(task => task.status === 'done');
  }

  onSearchChange() {
    this.applyFilters();
  }

  onFilterChange() {
    this.applyFilters();
  }

  openCreateModal() {
    this.newTask = {
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      category: 'work'
    };
    this.showCreateModal = true;
  }

  openCreateModalWithStatus(status: Task['status']) {
    this.newTask = {
      title: '',
      description: '',
      status: status,
      priority: 'medium',
      category: 'work'
    };
    this.showCreateModal = true;
  }

  closeCreateModal() {
    this.showCreateModal = false;
  }

  openEditModal(task: Task) {
    this.editingTask = { ...task };
    this.showEditModal = true;
  }

  closeEditModal() {
    this.showEditModal = false;
    this.editingTask = null;
  }

  openDetailsModal(task: Task) {
    this.viewingTask = task;
    this.showDetailsModal = true;
  }

  closeDetailsModal() {
    this.showDetailsModal = false;
    this.viewingTask = undefined;
  }

  openDeleteModal(task: Task) {
    this.deletingTask = task;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.deletingTask = null;
  }

  // View mode methods
  setViewMode(mode: 'kanban' | 'list' | 'chart') {
    this.viewMode = mode;
  }

  // Computed properties for chart data
  get statusChartData() {
    const statusCounts = {
      todo: this.filteredTasks.filter(t => t.status === 'todo').length,
      'in-progress': this.filteredTasks.filter(t => t.status === 'in-progress').length,
      done: this.filteredTasks.filter(t => t.status === 'done').length
    };
    return statusCounts;
  }

  get priorityChartData() {
    const priorityCounts = {
      low: this.filteredTasks.filter(t => t.priority === 'low').length,
      medium: this.filteredTasks.filter(t => t.priority === 'medium').length,
      high: this.filteredTasks.filter(t => t.priority === 'high').length
    };
    return priorityCounts;
  }

  get categoryChartData() {
    const categoryCounts = {
      work: this.filteredTasks.filter(t => t.category === 'work').length,
      personal: this.filteredTasks.filter(t => t.category === 'personal').length,
      shopping: this.filteredTasks.filter(t => t.category === 'shopping').length,
      health: this.filteredTasks.filter(t => t.category === 'health').length
    };
    return categoryCounts;
  }

  createTask() {
    if (!this.newTask.title?.trim()) return;

    const taskToCreate = {
      title: this.newTask.title,
      description: this.newTask.description || '',
      status: this.newTask.status as Task['status'],
      priority: this.newTask.priority as Task['priority'],
      category: this.newTask.category as Task['category'],
      dueDate: this.newTask.dueDate ? new Date(this.newTask.dueDate).toISOString() : undefined
    };

    this.taskService.createTask(taskToCreate).subscribe({
      next: () => {
        this.closeCreateModal();
        // No need to call applyFilters() - the service updates the observable automatically
      },
      error: (error) => {
        console.error('Failed to create task:', error);
        // TODO: Show error message to user
      }
    });
  }

  updateTask() {
    if (!this.editingTask || !this.editingTask.title?.trim()) return;

    const updateRequest = {
      title: this.editingTask.title,
      description: this.editingTask.description,
      status: this.editingTask.status,
      priority: this.editingTask.priority,
      category: this.editingTask.category,
      dueDate: this.editingTask.dueDate ? new Date(this.editingTask.dueDate).toISOString() : undefined
    };

    this.taskService.updateTask(this.editingTask.id, updateRequest).subscribe({
      next: () => {
        this.closeEditModal();
        // No need to call applyFilters() - the service updates the observable automatically
      },
      error: (error) => {
        console.error('Failed to update task:', error);
        // TODO: Show error message to user
      }
    });
  }

  deleteTask() {
    if (!this.deletingTask) return;

    this.taskService.deleteTask(this.deletingTask.id).subscribe({
      next: () => {
        this.closeDeleteModal();
        // No need to call applyFilters() - the service updates the observable automatically
      },
      error: (error) => {
        console.error('Failed to delete task:', error);
        this.closeDeleteModal();
        // TODO: Show error message to user
      }
    });
  }

  updateTaskStatus(task: Task, newStatus: Task['status']) {
    this.taskService.updateTask(task.id, { status: newStatus }).subscribe({
      next: () => {
        // No need to call applyFilters() - the service updates the observable automatically
      },
      error: (error) => {
        console.error('Failed to update task status:', error);
        // TODO: Show error message to user
      }
    });
  }

  onTaskDrop(event: CdkDragDrop<Task[]>) {
    if (event.previousContainer === event.container) {
      // Same column - reorder within the column
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // Different column - move task and update status
      const task = event.previousContainer.data[event.previousIndex];
      const newStatus = this.getStatusFromContainerId(event.container.id);

      if (newStatus && this.canEditTask(task)) {
        // Update task status via service
        this.taskService.updateTask(task.id, { status: newStatus }).subscribe({
          next: () => {
            // Move item to new container
            transferArrayItem(
              event.previousContainer.data,
              event.container.data,
              event.previousIndex,
              event.currentIndex
            );
            // Update filtered tasks and kanban columns
            this.applyFilters();
          },
          error: (error) => {
            console.error('Failed to update task status in drag:', error);
            // TODO: Show error message to user
          }
        });
      }
    }
  }

  private getStatusFromContainerId(containerId: string): Task['status'] | null {
    switch (containerId) {
      case 'todo-column': return 'todo';
      case 'in-progress-column': return 'in-progress';
      case 'done-column': return 'done';
      default: return null;
    }
  }

  getStatusColor(status: Task['status']): string {
    switch (status) {
      case 'todo': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      case 'in-progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'done': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  }

  getStatusClass(status?: Task['status']): string {
    switch (status) {
      case 'todo': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      case 'in-progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'done': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  }

  getPriorityClass(priority?: Task['priority']): string {
    switch (priority) {
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  }

  formatDate(date: Date | undefined): string {
    return date ? new Date(date).toLocaleDateString() : '';
  }

  getFormattedDueDate(task: Task | undefined): string {
    return task?.dueDate ? this.formatDate(task.dueDate) : 'No due date';
  }

  truncateText(text: string, maxLength: number = 60): string {
    if (!text || text.length <= maxLength) {
      return text;
    }
    return text.substring(0, maxLength).trim() + '...';
  }

  canEditTask(task?: Task): boolean {
    if (!this.currentUser || !this.currentUser.roles) return false;
    // Simple permission check - owners and admins can edit all, viewers can only view
    const roleNames = this.currentUser.roles.map(role => role.name.toLowerCase());
    return roleNames.includes('owner') || roleNames.includes('admin');
  }

  canDeleteTask(task?: Task): boolean {
    if (!this.currentUser || !this.currentUser.roles) return false;
    // Only owners can delete tasks
    const roleNames = this.currentUser.roles.map(role => role.name.toLowerCase());
    return roleNames.includes('owner');
  }
}
