import { TentacleOS } from './core/TentacleOS';
import { ConfigLoader } from './core/config/ConfigLoader';
import { CommandRegistry } from './cli/CommandRegistry';
import { AgentManager } from './core/agents/AgentManager';
import { ModelRouter } from './core/proxy/ModelRouter';
import { EnvLoader } from './core/config/EnvLoader';

// Load environment variables
EnvLoader.load();

// Load configuration
const config = new ConfigLoader().load();

// Initialize core components
const modelRouter = new ModelRouter(config);
const agentManager = new AgentManager(config);
const commandRegistry = new CommandRegistry();

// Create and start TentacleOS
const tentacleOS = new TentacleOS({
  config,
  modelRouter,
  agentManager,
  commandRegistry,
});

// Register all commands
commandRegistry.registerAll();

// Start the system
tentacleOS.start();

// Export for testing/use
export { tentacleOS };

// Graceful shutdown
process.on('SIGINT', () => {
  tentacleOS.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  tentacleOS.stop();
  process.exit(0);
});