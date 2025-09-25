import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Task } from '../models/task.model';

export interface CreateTaskRequest {
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  category: 'work' | 'personal' | 'shopping' | 'health';
  dueDate?: string; // ISO string
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: 'todo' | 'in-progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
  category?: 'work' | 'personal' | 'shopping' | 'health';
  dueDate?: string; // ISO string
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly API_URL = 'http://localhost:3007/api';
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();

  constructor(private http: HttpClient) {
    // Load initial tasks
    this.loadTasks();
  }

  private loadTasks(): void {
    this.getTasks().subscribe({
      next: (tasks) => this.tasksSubject.next(tasks),
      error: (error) => console.error('Failed to load tasks:', error)
    });
  }

  private updateLocalTasks(task: Task): void {
    const currentTasks = this.tasksSubject.value;
    const existingIndex = currentTasks.findIndex(t => t.id === task.id);

    if (existingIndex >= 0) {
      // Update existing task
      const updatedTasks = [...currentTasks];
      updatedTasks[existingIndex] = task;
      this.tasksSubject.next(updatedTasks);
    } else {
      // Add new task
      this.tasksSubject.next([...currentTasks, task]);
    }
  }

  private removeLocalTask(taskId: string): void {
    const currentTasks = this.tasksSubject.value;
    const filteredTasks = currentTasks.filter(t => t.id !== taskId);
    this.tasksSubject.next(filteredTasks);
  }

  createTask(request: CreateTaskRequest): Observable<Task> {
    return this.http.post<Task>(`${this.API_URL}/tasks`, request).pipe(
      tap(task => this.updateLocalTasks(this.transformTaskFromApi(task))),
      catchError(this.handleError)
    );
  }

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.API_URL}/tasks`).pipe(
      map(tasks => tasks.map(task => this.transformTaskFromApi(task))),
      tap(tasks => this.tasksSubject.next(tasks)),
      catchError(this.handleError)
    );
  }

  getTask(id: string): Observable<Task> {
    return this.http.get<Task>(`${this.API_URL}/tasks/${id}`).pipe(
      map(task => this.transformTaskFromApi(task)),
      catchError(this.handleError)
    );
  }

  updateTask(id: string, request: UpdateTaskRequest): Observable<Task> {
    return this.http.patch<Task>(`${this.API_URL}/tasks/${id}`, request).pipe(
      tap(task => this.updateLocalTasks(this.transformTaskFromApi(task))),
      catchError(this.handleError)
    );
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/tasks/${id}`).pipe(
      tap(() => this.removeLocalTask(id)),
      catchError(this.handleError)
    );
  }

  private transformTaskFromApi(task: any): Task {
    return {
      ...task,
      dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
      createdAt: new Date(task.createdAt),
      updatedAt: new Date(task.updatedAt)
    };
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('Task service error:', error);
    return throwError(() => new Error(error.error?.message || 'An error occurred'));
  }

  // Legacy methods for backward compatibility (these will be removed)
  getTasksByStatus(status: Task['status']): Observable<Task[]> {
    return this.tasks$.pipe(
      map(tasks => tasks.filter(t => t.status === status))
    );
  }

  getTasksByCategory(category: Task['category']): Observable<Task[]> {
    return this.tasks$.pipe(
      map(tasks => tasks.filter(t => t.category === category))
    );
  }

  getTasksByPriority(priority: Task['priority']): Observable<Task[]> {
    return this.tasks$.pipe(
      map(tasks => tasks.filter(t => t.priority === priority))
    );
  }
}
