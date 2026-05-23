import { Logger } from '../core/utils/Logger';
import * as child_process from 'child_process';
import * as os from 'os';

export class DependencyInstaller {
  private logger: Logger;

  constructor() {
    this.logger = new Logger('DependencyInstaller');
  }

  public async install(): Promise<void> {
    this.logger.info('Checking and installing dependencies...');

    try {
      // Detect OS and install system packages
      const platform = os.platform();

      if (platform === 'linux') {
        await this.installLinuxPackages();
      } else if (platform === 'darwin') {
        await this.installMacOSPackages();
      } else if (platform === 'win32') {
        await this.installWindowsPackages();
      } else {
        this.logger.warn(`Unsupported platform: ${platform}. Skipping system package installation.`);
      }

      // Install Node.js dependencies
      this.logger.info('Installing Node.js dependencies...');
      this.runCommand('npm install --production', { cwd: process.cwd() });
      this.logger.info('Node.js dependencies installed');

      // Verify installation
      this.validateInstallation();

      this.logger.info('All dependencies installed successfully!');

    } catch (error) {
      this.logger.error('Dependency installation failed:', error);
      throw error;
    }
  }

  private async installLinuxPackages(): Promise<void> {
    this.logger.info('Installing Linux system packages...');

    // Check if we need to install packages
    const neededPackages: string[] = [];

    // Common packages needed: build-essential, python3, make, g++, curl, wget, etc.
    const commonPackages = ['build-essential', 'python3', 'make', 'g++', 'curl', 'wget', 'git'];

    for (const pkg of commonPackages) {
      const { stdout } = this.runCommand(`dpkg -s ${pkg} 2>/dev/null || echo "NOT INSTALLED"`, {
        cwd: process.cwd(),
        detached: true, // Run in detached shell
      });
      if (stdout.includes('NOT INSTALLED')) {
        neededPackages.push(pkg);
      }
    }

    if (neededPackages.length > 0) {
      this.runCommand(`sudo apt-get update && sudo apt-get install -y ${neededPackages.join(' ')}`, {
        cwd: process.cwd(),
        detached: true,
      });
      this.logger.info(`Installed Linux packages: ${neededPackages.join(', ')}`);
    } else {
      this.logger.info('Linux system packages already installed');
    }
  }

  private async installMacOSPackages(): Promise<void> {
    this.logger.info('Installing macOS packages...');

    // Check/Install Homebrew
    try {
      this.runCommand('brew --version', { cwd: process.cwd() });
    } catch {
      this.logger.info('Installing Homebrew...');
      this.runCommand(
        '/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"',
        { cwd: process.cwd(), detached: true }
      );
    }

    // Install needed packages
    const packages = ['python3', 'make', 'gcc'];
    const needed: string[] = [];

    for (const pkg of packages) {
      try {
        this.runCommand(`brew list ${pkg} >/dev/null 2>&1`, { cwd: process.cwd() });
      } catch {
        needed.push(pkg);
      }
    }

    if (needed.length > 0) {
      this.runCommand(`brew install ${needed.join(' ')}`, { cwd: process.cwd() });
      this.logger.info(`Installed macOS packages: ${needed.join(', ')}`);
    } else {
      this.logger.info('macOS packages already installed');
    }
  }

  private async installWindowsPackages(): Promise<void> {
    this.logger.info('Installing Windows packages...');

    // Check/Install Chocolatey
    try {
      this.runCommand('choco --version', { cwd: process.cwd() });
    } catch {
      this.logger.info('Installing Chocolatey...');
      this.runCommand(`
        Set-ExecutionPolicy Bypass -Scope Process -Force
        iex ((New-Object System.Net.WebClient).DownloadString('https://chocolatey.org/install.ps1'))
      `, {
        cwd: process.cwd(),
        shell: 'powershell',
        detached: true
      });
    }

    // Install needed packages
    const packages = ['python', 'make', 'gcc'];
    const needed: string[] = [];

    for (const pkg of packages) {
      try {
        this.runCommand(`choco list --local-only | grep ${pkg}`, { cwd: process.cwd(), shell: 'powershell' });
      } catch {
        needed.push(pkg);
      }
    }

    if (needed.length > 0) {
      this.runCommand(`choco install -y ${needed.join(' ')}`, { cwd: process.cwd(), shell: 'powershell' });
      this.logger.info(`Installed Windows packages: ${needed.join(', ')}`);
    } else {
      this.logger.info('Windows packages already installed');
    }
  }

  private runCommand(command: string, options: any = {}): any {
    const cwd = options.cwd || process.cwd();
    const detached = options.detached || false;
    const shell = options.shell || 'bash';

    if (detached) {
      // Run command in detached mode (background)
      if (shell === 'powershell' && os.platform() === 'win32') {
        const { exec } = require('child_process');
        return exec(command);
      } else {
        const { exec } = require('child_process');
        return exec(command);
      }
    } else {
      // Run command and wait for completion
      const { execSync } = require('child_process');
      return execSync(command, { cwd, stdio: [0, 1, 2] });
    }
  }

  private validateInstallation(): void {
    // Validate Node.js
    try {
      this.runCommand('node --version');
      this.logger.info('Node.js is installed');
    } catch {
      throw new Error('Node.js is not installed correctly');
    }

    // Validate npm
    try {
      this.runCommand('npm --version');
      this.logger.info('npm is installed');
    } catch {
      throw new Error('npm is not installed correctly');
    }

    // Check package.json exists
    const pkgPath = path.join(process.cwd(), 'package.json');
    if (!fs.existsSync(pkgPath)) {
      throw new Error('package.json not found in project root');
    }

    this.logger.info('Installation validation passed!');
  }
}