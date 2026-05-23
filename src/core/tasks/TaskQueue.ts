import { Logger } from '../utils/Logger';

export class TaskQueue {
  private tasks: any[] = [];
  private processing: Map<string, any> = new Map();
  private completed: any[] = [];
  private failed: any[] = [];
  private logger: Logger;

  constructor() {
    this.logger = new Logger('TaskQueue');
  }

  public add(task: any): void {
    this.logger.debug(`Adding task to queue: ${task.id || 'unknown'}`);
    this.tasks.push(task);
  }

  public async getNext(): Promise<any> {
    if (this.tasks.length === 0) {
      throw new Error('Task queue is empty');
    }

    const task = this.tasks.shift()!;
    this.processing.set(task.id, task);
    return task;
  }

  public getBatch(size: number): any[] {
    const batch = this.tasks.splice(0, size);
    batch.forEach(task => this.processing.set(task.id, task));
    return batch;
  }

  public async processNext(): Promise<any> {
    if (this.tasks.length === 0) {
      throw new Error('Task queue is empty');
    }

    const task = this.tasks.shift()!;
    this.processing.set(task.id, task);

    try {
      this.logger.debug(`Processing task: ${task.id}`);

      // Execute task (would delegate to agent manager in production)
      const result = await this.executeTask(task);

      this.completed.push(task);
      this.processing.delete(task.id);

      this.logger.debug(`Task completed: ${task.id}`);
      return result;

    } catch (error) {
      this.logger.error(`Task failed: ${task.id}`, error);
      this.failed.push({ task, error, timestamp: new Date() });
      this.processing.delete(task.id);
      throw error;
    }
  }

  public async processAll(): Promise<void> {
    while (this.tasks.length > 0) {
      try {
        await this.processNext();
      } catch (error) {
        // Continue processing other tasks
        this.logger.error('Error processing task, continuing with next', error);
      }
    }
  }

  public pause(): void {
    // Implementation for pausing
  }

  public getSize(): number {
    return this.tasks.length;
  }

  public getStatus(): any {
    return {
      size: this.tasks.length,
      processing: this.processing.size,
      completed: this.completed.length,
      failed: this.failed.length,
      pending: this.tasks.length + this.processing.size,
    };
  }

  public markCompleted(task: any, result: any): void {
    this.completed.push({ task, result, timestamp: new Date() });
    this.processing.delete(task.id);
  }

  public markFailed(task: any, error: Error): void {
    this.failed.push({ task, error, timestamp: new Date() });
    this.processing.delete(task.id);
  }

  private async executeTask(task: any): Promise<any> {
    // Simulate task execution
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          taskId: task.id,
          status: 'completed',
          result: `Result for task ${task.id}`,
          timestamp: new Date()
        });
      }, 1000);
    });
  }
}