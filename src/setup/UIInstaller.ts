import { Logger } from '../core/utils/Logger';
import * as child_process from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export class UIInstaller {
  private logger: Logger;

  constructor() {
    this.logger = new Logger('UIInstaller');
  }

  public async install(): Promise<void> {
    this.logger.info('Installing Ink React UI...');

    try {
      // Check if Create React App is available
      this.runCommand('npx create-react-app tentacle-ui --template typescript', {
        stdio: [0, 1, 2],
      });

      // Move into UI directory
      process.chdir('tentacle-ui');

      // Install additional dependencies
      this.runCommand('npm install @chakra-ui/react @emotion/react @emotion/styled @hookform/resolvers @hookform/react-select @hookform/react-hook-form zod @tanstack/react-chart @tanstack/react-chart-common @tanstack/react-chart-gl @tanstack/react-table @tanstack/react-victory @tanstack/react-victory-core @tanstack/react-victory-animation @tanstack/react-victory-bar @tanstack/react-victory-box @tanstack/react-victory-canvas @tanstack/react-victory-chart @tanstack/react-victory-core @tanstack/react-victory-group @tanstack/react-victory-legend @tanstack/react-victory-line @tanstack/react-victory-pie @tanstack/react-victory-scatter @tanstack/react-victory-stack @tanstack/react-victory-tooltip @tanstack/react-victory-axis @tanstack/react-victory-venn @tanstack/react-victory-polar @tanstack/react-victory-heatmap @tanstack/react-victory-candlestick @tanstack/react-victory-pie @tanstack/react-victory-donut @tanstack/react-victory-gloe @tanstack/react-victory-selection @tanstack/react-victory-selection-container @tanstack/react-victory-tooltip @tanstack/react-victory-venn @tanstack/react-victory-world @tanstack/react-victory-animation @tanstack/react-victory-container @tanstack/react-victory-label @tanstack/react-victory-primitives @tanstack/react-victory-shape @tanstack/react-victory-theme @tanstack/react-victory-types @tanstack/react-victory-util @tanstack/react-victory-with-plugins', {
        stdio: [0, 1, 2],
      });

      // Copy tentacleOS-specific UI components
      this.copyUIComponents();

      // Build the UI
      this.runCommand('npm run build', {
        stdio: [0, 1, 2],
      });

      // Return to project root
      process.chdir('..');

      this.logger.info('Ink React UI installed successfully!');
      this.logger.info('UI available at http://localhost:3000');

    } catch (error) {
      this.logger.error('Failed to install UI:', error);
      throw error;
    }
  }

  private copyUIComponents(): void {
    // Create source and target paths
    const sourceDir = path.join(__dirname, '../ui/components');
    const targetDir = path.join(process.cwd(), 'tentacle-ui/src/components');

    // Ensure target directory exists
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    // Copy component files
    if (fs.existsSync(sourceDir)) {
      const components = fs.readdirSync(sourceDir);
      for (const component of components) {
        const sourceFile = path.join(sourceDir, component);
        const targetFile = path.join(targetDir, component);
        fs.copyFileSync(sourceFile, targetFile);
      }
    }

    // Update App.tsx to include tentacleOS components
    const appPath = path.join(process.cwd(), 'tentacle-ui/src/App.tsx');
    const appContent = `
import React from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { Dashboard } from './components/Dashboard';
import { ThemeProvider } from './components/ThemeProvider';
import { Layout } from './components/Layout';

function App() {
  return (
    <ChakraProvider>
      <ThemeProvider>
        <Layout>
          <Dashboard />
        </Layout>
      </ThemeProvider>
    </ChakraProvider>
  );
}

export default App;
    `;

    fs.writeFileSync(appPath, appContent);
  }

  private runCommand(command: string, options: any = {}): void {
    const cwd = options.cwd || process.cwd();
    const stdio = options.stdio || [0, 1, 2];

    const { execSync } = require('child_process');
    execSync(command, { cwd, stdio });
  }
}