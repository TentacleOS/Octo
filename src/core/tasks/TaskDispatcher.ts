import { Logger } from '../core/utils/Logger';
import { Config } from '../core/config/ConfigLoader';
import { TaskQueue } from '../core/tasks/TaskQueue';
import { AgentManager } from '../core/agents/AgentManager';
import { BlockchainManager } from '../core/blockchain/BlockchainManager';

export interface TaskDispatcherConfig {
  maxConcurrentTasks: number;
  taskTimeout: number;
  batchProcessing: boolean;
  batchSize: number;
  batchTimeout: number;
}

export class TaskDispatcher {
  private config: TaskDispatcherConfig;
  private taskQueue: TaskQueue;
  private agentManager: AgentManager;
  private blockchainManager: BlockchainManager;
  private logger: Logger;
  private isRunning: boolean = false;
  private activeTasks: Map<string, NodeJS.Timeout> = new Map();

  constructor(config: Config, taskQueue: TaskQueue, agentManager: AgentManager, blockchainManager: BlockchainManager) {
    this.config = {
      maxConcurrentTasks: config.security.maxConcurrentTasks || 10,
      taskTimeout: config.security.taskTimeout || 300000,
      batchProcessing: config.tentacle.swarmEnabled || false,
      batchSize: 5,
      batchTimeout: 30000,
    };
    this.taskQueue = taskQueue;
    this.agentManager = agentManager;
    this.blockchainManager = blockchainManager;
    this.logger = new Logger('TaskDispatcher');
  }

  public start(): void {
    if (this.isRunning) return;

    this.isRunning = true;
    this.logger.info('Starting Task Dispatcher...');

    // Start processing loop
    this.processQueue();

    // Start batch processor if enabled
    if (this.config.batchProcessing) {
      this.startBatchProcessor();
    }

    this.logger.info('Task Dispatcher started');
  }

  public stop(): void {
    this.isRunning = false;
    this.logger.info('Stopping Task Dispatcher...');

    // Clear all active task timeouts
    this.activeTasks.forEach((timeout, taskId) => {
      clearTimeout(timeout);
    });
    this.activeTasks.clear();

    this.logger.info('Task Dispatcher stopped');
  }

  private async processQueue(): Promise<void> {
    if (!this.isRunning) return;

    // Check if we can process more tasks
    const activeCount = this.activeTasks.size;
    const queueSize = this.taskQueue.getSize();

    if (activeCount >= this.config.maxConcurrentTasks || queueSize === 0) {
      // Schedule next check
      setTimeout(() => this.processQueue(), 1000);
      return;
    }

    // Process next task
    try {
      const task = await this.taskQueue.getNext();
      if (task) {
        this.dispatchTask(task);
      }
    } catch (error) {
      this.logger.error('Error processing task:', error);
    }

    // Continue processing
    setImmediate(() => this.processQueue());
  }

  private async dispatchTask(task: any): Promise<void> {
    const taskId = task.id || Date.now().toString();

    this.logger.debug(`Dispatching task: ${taskId} (${task.type})`);

    // Set timeout
    const timeout = setTimeout(() => {
      this.logger.warn(`Task timeout: ${taskId}`);
      this.activeTasks.delete(taskId);
      this.taskQueue.markFailed(task);
    }, this.config.taskTimeout);

    this.activeTasks.set(taskId, timeout);

    try {
      // Dispatch based on task type
      let result;

      switch (task.type) {
        case 'blockchain':
          result = await this.dispatchBlockchainTask(task);
          break;
        case 'code':
          result = await this.dispatchCodeTask(task);
          break;
        case 'system':
          result = await this.dispatchSystemTask(task);
          break;
        default:
          result = await this.dispatchGeneralTask(task);
      }

      // Mark task as completed
      this.taskQueue.markCompleted(task, result);
      this.activeTasks.delete(taskId);

    } catch (error) {
      this.logger.error(`Task failed: ${taskId}`, error);
      this.taskQueue.markFailed(task, error);
      this.activeTasks.delete(taskId);
    }
  }

  private async dispatchBlockchainTask(task: any): Promise<any> {
    const blockchainAgent = this.agentManager.getAgent('blockchain');
    return await blockchainAgent.execute(task);
  }

  private async dispatchCodeTask(task: any): Promise<any> {
    const codeAgent = this.agentManager.getAgent('code');
    return await codeAgent.execute(task);
  }

  private async dispatchSystemTask(task: any): Promise<any> {
    const systemAgent = this.agentManager.getAgent('system');
    return await systemAgent.execute(task);
  }

  private async dispatchGeneralTask(task: any): Promise<any> {
    const agent = this.agentManager.getAgent('general');
    return await agent.execute(task);
  }

  private startBatchProcessor(): void {
    setInterval(() => {
      if (!this.isRunning) return;

      this.logger.debug('Batch processor running...');

      // Get batch of tasks
      const batch = this.taskQueue.getBatch(this.config.batchSize);
      if (batch.length > 0) {
        this.processBatch(batch);
      }
    }, this.config.batchTimeout);
  }

  private async processBatch(tasks: any[]): Promise<void> {
    this.logger.debug(`Processing batch of ${tasks.length} tasks`);

    try {
      // Use swarm coordination
      const results = await this.agentManager.dispatchSwarm(tasks);

      tasks.forEach((task: any, index: number) => {
        this.taskQueue.markCompleted(task, results[index]);
      });

    } catch (error) {
      this.logger.error('Batch processing failed:', error);
      tasks.forEach((task: any) => this.taskQueue.markFailed(task, error));
    }
  }

  public getStats(): any {
    return {
      activeTasks: this.activeTasks.size,
      queueSize: this.taskQueue.getSize(),
      maxConcurrent: this.config.maxConcurrentTasks,
      batchProcessing: this.config.batchProcessing,
    };
  }
}