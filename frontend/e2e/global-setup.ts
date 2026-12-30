import { execSync } from 'node:child_process';
import path from 'node:path';

export default async function globalSetup() {
  const backendDir = path.resolve(__dirname, '../../backend');
  console.log('> Seeding E2E user (backend/scripts/e2e-seed.js)...');
  execSync('node scripts/e2e-seed.js', { cwd: backendDir, stdio: 'inherit' });

  console.log('> Checking backend health at http://localhost:3000/api/v1/health...');
  const res = await fetch('http://localhost:3000/api/v1/health');
  if (!res.ok) {
    throw new Error(
      'Backend not reachable. Start it with `cd backend && npm run start:dev`.',
    );
  }
  console.log('> Backend OK.');
}