import { Logger } from '../core/utils/Logger';
import { BlockchainAgent } from '../agents/BlockchainAgent';
import { CodeAgent } from '../agents/CodeAgent';
import { SystemAgent } from '../agents/SystemAgent';
import { GeneralAgent } from '../agents/GeneralAgent';

export interface Agent {
  id: string;
  type: string;
  capabilities: string[];
  isBusy(): boolean;
  execute(task: any): Promise<any>;
  initialize(): Promise<void>;
  shutdown(): void;
  getTasksCompleted(): number;
  getLastTask(): string | null;
}

export class AgentManager {
  private config: any;
  private logger: Logger;
  private agents: Map<string, Agent> = new Map();
  private agentTypes: string[] = ['blockchain', 'code', 'system', 'general'];

  constructor(config: any) {
    this.config = config;
    this.logger = new Logger('AgentManager');
  }

  public async initialize(): Promise<void> {
    this.logger.info('Initializing AgentManager...');

    // Create default agents
    for (const agentType of this.agentTypes) {
      await this.createAgent(agentType);
    }

    this.logger.info(`AgentManager initialized with ${this.agents.size} agents`);
  }

  public async createAgent(agentType: string, config?: any): Promise<Agent> {
    this.logger.debug(`Creating agent: ${agentType}`);

    let agent: Agent;

    switch (agentType) {
      case 'blockchain':
        agent = new BlockchainAgent();
        break;
      case 'code':
        agent = new CodeAgent();
        break;
      case 'system':
        agent = new SystemAgent();
        break;
      default:
        agent = new GeneralAgent();
    }

    await agent.initialize();
    this.agents.set(agentType, agent);

    this.logger.info(`Agent created: ${agent.id} (${agentType})`);
    return agent;
  }

  public getAgent(agentType: string): Agent {
    const agent = this.agents.get(agentType);
    if (!agent) {
      throw new Error(`Agent not found: ${agentType}`);
    }
    return agent;
  }

  public getAgentsByCapability(capability: string): Agent[] {
    return Array.from(this.agents.values())
      .filter(agent => agent.capabilities.includes(capability));
  }

  public async dispatchTask(task: any, options: any = {}): Promise<any> {
    this.logger.debug(`Dispatching task: ${task.type}`);

    // Find suitable agent
    let agent: Agent;

    if (options.agentId) {
      agent = this.getAgent(options.agentId);
    } else {
      const capableAgents = this.getAgentsByCapability(task.type);
      if (capableAgents.length === 0) {
        throw new Error(`No agent available for task type: ${task.type}`);
      }
      agent = capableAgents[0];
    }

    // Dispatch task to agent
    return await agent.execute(task);
  }

  public async dispatchSwarm(tasks: any[]): Promise<any[]> {
    this.logger.debug(`Dispatching swarm of ${tasks.length} tasks`);

    // Use coordinator for parallel execution
    const results = [];
    for (const task of tasks) {
      try {
        const result = await this.dispatchTask(task);
        results.push(result);
      } catch (error) {
        this.logger.error(`Swarm task failed: ${task.type}`, error);
        results.push({ error: error.message });
      }
    }

    return results;
  }

  public getStatus(): any[] {
    return Array.from(this.agents.values()).map(agent => ({
      id: agent.id,
      type: agent.type,
      state: agent.isBusy() ? 'busy' : 'idle',
      tasksCompleted: agent.getTasksCompleted(),
      lastTask: agent.getLastTask(),
      capabilities: agent.capabilities,
    }));
  }

  public shutdown(): void {
    this.logger.info('Shutting down AgentManager...');

    for (const agent of this.agents.values()) {
      agent.shutdown();
    }

    this.logger.info('AgentManager shutdown complete');
  }
}