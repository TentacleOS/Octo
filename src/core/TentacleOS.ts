import { Config } from './config/ConfigLoader';
import { ModelRouter } from './proxy/ModelRouter';
import { AgentManager } from './agents/AgentManager';
import { CommandRegistry } from '../cli/CommandRegistry';
import { TaskQueue } from './tasks/TaskQueue';
import { Metrics } from './utils/Metrics';
import { Logger } from './utils/Logger';

export interface TentacleOSDependencies {
  config: Config;
  modelRouter: ModelRouter;
  agentManager: AgentManager;
  commandRegistry: CommandRegistry;
}

export class TentacleOS {
  private config: Config;
  private modelRouter: ModelRouter;
  private agentManager: AgentManager;
  private commandRegistry: CommandRegistry;
  private taskQueue: TaskQueue;
  private metrics: Metrics;
  private logger: Logger;
  private isRunning: boolean = false;

  constructor(deps: TentacleOSDependencies) {
    this.config = deps.config;
    this.modelRouter = deps.modelRouter;
    this.agentManager = deps.agentManager;
    this.commandRegistry = deps.commandRegistry;
    this.taskQueue = new TaskQueue();
    this.metrics = new Metrics();
    this.logger = new Logger('TentacleOS');
  }

  public start(): void {
    if (this.isRunning) {
      this.logger.warn('TentacleOS is already running');
      return;
    }

    this.logger.info('Starting tentacleOS brain...');

    // Initialize components
    this.modelRouter.initialize();
    this.agentManager.initialize();
    this.commandRegistry.registerAll();

    // Start background processes
    this.startTaskProcessor();
    this.startMetricsCollector();

    this.isRunning = true;
    this.logger.info('tentacleOS brain started successfully');
  }

  public stop(): void {
    if (!this.isRunning) return;

    this.logger.info('Shutting down tentacleOS brain...');

    this.taskQueue.pause();
    this.agentManager.shutdown();
    this.modelRouter.dispose();

    this.isRunning = false;
    this.logger.info('tentacleOS brain shutdown complete');
  }

  public async executeCommand(command: string, args: string[]): Promise<any> {
    this.logger.debug(`Executing command: ${command} with args: ${args.join(' ')}`);

    const handler = this.commandRegistry.getHandler(command);
    if (!handler) {
      throw new Error(`Unknown command: ${command}`);
    }

    return await handler.execute(args);
  }

  public async dispatchTask(task: any): Promise<any> {
    this.logger.debug(`Dispatching task: ${task.type}`);

    // Add to queue
    this.taskQueue.add(task);

    // Process immediately if possible
    return await this.taskQueue.processNext();
  }

  public getAgent(agentType: string): any {
    return this.agentManager.getAgent(agentType);
  }

  public getModelRouter(): ModelRouter {
    return this.modelRouter;
  }

  private startTaskProcessor(): void {
    setInterval(() => {
      if (this.isRunning) {
        this.taskQueue.processAll();
      }
    }, this.config.tentacle.taskProcessorInterval || 1000);
  }

  private startMetricsCollector(): void {
    setInterval(() => {
      this.metrics.collect();
    }, this.config.metricsInterval || 5000);
  }

  public getStatus(): any {
    return {
      running: this.isRunning,
      agents: this.agentManager.getStatus(),
      taskQueue: this.taskQueue.getStatus(),
      modelRouter: this.modelRouter.getStatus(),
      metrics: this.metrics.getSnapshot(),
    };
  }
}