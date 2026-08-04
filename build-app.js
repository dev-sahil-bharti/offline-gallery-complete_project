const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🏁 Starting StudioGallery Windows Build Pipeline...');

const rootDir = __dirname;
const clientDir = path.join(rootDir, 'client');
const electronDir = path.join(rootDir, 'electron');
const clientDistSource = path.join(clientDir, 'dist');
const clientDistDest = path.join(electronDir, 'client-dist');

try {
  // Step 1: Install electron dependencies if node_modules doesn't exist
  const electronModules = path.join(electronDir, 'node_modules');
  if (!fs.existsSync(electronModules)) {
    console.log('📦 Installing Electron package dependencies...');
    execSync('npm install', { cwd: electronDir, stdio: 'inherit' });
  }

  // Step 2: Build the React client app
  console.log('⚡ Step 1/4: Compiling React client application...');
  execSync('npm run build', { cwd: clientDir, stdio: 'inherit' });

  // Step 3: Clear and copy client dist to electron/client-dist
  console.log('📂 Step 2/4: Syncing compiled client assets to Electron wrap directory...');
  if (fs.existsSync(clientDistDest)) {
    fs.rmSync(clientDistDest, { recursive: true, force: true });
  }
  fs.mkdirSync(clientDistDest, { recursive: true });

  // Use fs.cpSync for recursive copy
  fs.cpSync(clientDistSource, clientDistDest, { recursive: true });
  console.log('✅ Asset sync complete.');

  // Step 4: Run Electron Builder inside electron directory
  console.log('🛠️ Step 3/4: Packaging Electron app and generating Windows Installer...');
  execSync('npm run package', { cwd: electronDir, stdio: 'inherit' });

  console.log('🎉 Step 4/4: Build Completed Successfully!');
  console.log(`🚀 Standalone installer setup generated in: ${path.join(electronDir, 'dist-installer')}`);

} catch (error) {
  console.error('❌ Build failed due to errors:', error.message);
  process.exit(1);
}
