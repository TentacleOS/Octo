import { CommandHandler } from './CommandHandler';
import { Logger } from '../core/utils/Logger';
import { AgentManager } from '../core/agents/AgentManager';

export class AgentsCommand implements CommandHandler {
  private logger: Logger;
  private agentManager: AgentManager;

  constructor(agentManager: AgentManager) {
    this.logger = new Logger('AgentsCommand');
    this.agentManager = agentManager;
  }

  public async execute(args: string[]): Promise<any> {
    this.logger.info('Listing agents...');
    const status = this.agentManager.getStatus();
    return { success: true, agents: status };
  }

  public getDescription(): string {
    return 'List and manage agents';
  }

  public getHelp(): string {
    return 'Usage: octo agents\nLists all agents and their status';
  }
}