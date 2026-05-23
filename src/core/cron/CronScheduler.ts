import { Logger } from '../core/utils/Logger';
import { Config } from '../core/config/ConfigLoader';
import { TaskDispatcher } from './TaskDispatcher';

export interface CronJobConfig {
  schedule: string;
  taskType: string;
  taskData?: any;
  enabled: boolean;
  lastRun?: Date;
  nextRun?: Date;
}

export class CronScheduler {
  private config: Config;
  private taskDispatcher: TaskDispatcher;
  private logger: Logger;
  private jobs: Map<string, any> = new Map();
  private isRunning: boolean = false;

  constructor(config: Config, taskDispatcher: TaskDispatcher) {
    this.config = config;
    this.taskDispatcher = taskDispatcher;
    this.logger = new Logger('CronScheduler');
  }

  public start(): void {
    if (this.isRunning) return;

    this.isRunning = true;
    this.logger.info('Starting Cron Scheduler...');

    // Load scheduled jobs
    const jobs = this.loadJobs();

    // Schedule each job
    jobs.forEach(job => {
      if (job.enabled) {
        this.scheduleJob(job);
      }
    });

    this.logger.info(`Cron Scheduler started with ${jobs.length} jobs`);
  }

  public stop(): void {
    this.isRunning = false;
    this.logger.info('Stopping Cron Scheduler...');

    // Cancel all jobs
    this.jobs.forEach((task, jobId) => {
      task.destroy();
    });
    this.jobs.clear();

    this.logger.info('Cron Scheduler stopped');
  }

  public addJob(jobConfig: CronJobConfig): void {
    if (!this.isRunning) {
      throw new Error('Cron Scheduler is not running');
    }

    this.logger.info(`Adding cron job: ${jobConfig.schedule}`);

    const scheduledTask = this.scheduleJob(jobConfig);
    this.jobs.set(jobConfig.schedule + '_' + jobConfig.taskType, scheduledTask);

    this.logger.info(`Cron job scheduled: ${jobConfig.schedule}`);
  }

  public removeJob(schedule: string, taskType: string): void {
    const jobId = schedule + '_' + taskType;
    const task = this.jobs.get(jobId);

    if (task) {
      task.destroy();
      this.jobs.delete(jobId);
      this.logger.info(`Cron job removed: ${schedule} (${taskType})`);
    }
  }

  public getJobs(): CronJobConfig[] {
    // Load jobs from config or database
    return this.loadJobs();
  }

  public getJobStatus(): any {
    return Array.from(this.jobs.keys()).map(jobId => {
      // Get status from underlying cron library if available
      return { jobId, running: true };
    });
  }

  private loadJobs(): CronJobConfig[] {
    // In production, load from database or config file
    // For now, return some example jobs
    return [
      {
        schedule: '*/5 * * * *', // Every 5 minutes
        taskType: 'blockchain:monitor',
        taskData: {
          contract: '0x123...',
          events: ['Transfer', 'Approval'],
        },
        enabled: true,
      },
      {
        schedule: '0 9 * * *', // 9 AM daily
        taskType: 'ai:report',
        taskData: {
          type: 'daily-summary',
        },
        enabled: true,
      },
      {
        schedule: '0 */2 * * *', // Every 2 hours
        taskType: 'system:cleanup',
        taskData: {
          cache: true,
          logs: '7d',
        },
        enabled: true,
      },
      {
        schedule: '0 0 1 * *', // 1st of month
        taskType: 'blockchain:snapshot',
        taskData: {
          chains: ['ethereum', 'bsc', 'solana'],
          metrics: true,
        },
        enabled: true,
      },
    ];
  }

  private scheduleJob(jobConfig: CronJobConfig): any {
    const cron = require('node-cron');

    const scheduledTask = cron.schedule(jobConfig.schedule, async () => {
      this.logger.debug(`Running cron job: ${jobConfig.schedule}`);
      try {
        // Create task and dispatch
        const task = {
          type: jobConfig.taskType,
          data: jobConfig.taskData,
          id: Date.now().toString(),
        };

        await this.taskDispatcher.dispatchTask(task);
        jobConfig.lastRun = new Date();
      } catch (error) {
        this.logger.error(`Cron job failed: ${jobConfig.schedule}`, error);
      }
    });

    return scheduledTask;
  }
}