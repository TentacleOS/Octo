#!/usr/bin/env node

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

// Create TentacleOS
const tentacleOS = new TentacleOS({
  config,
  modelRouter,
  agentManager,
  commandRegistry,
});

// Register commands
commandRegistry.registerAll();

// Start the system
tentacleOS.start();

// Test: Dispatch a simple task
setTimeout(async () => {
  try {
    const result = await tentacleOS.dispatchTask({
      type: 'test',
      id: 'test-001',
    });
    console.log('Test task result:', result);
  } catch (error) {
    console.error('Test task failed:', error);
  }
}, 2000);

// Graceful shutdown
process.on('SIGINT', () => {
  tentacleOS.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  tentacleOS.stop();
  process.exit(0);
});