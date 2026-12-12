const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const appData = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
const KEY_FILE = path.join(appData, 'Aventura1CB', 'nvidia-api-key.dpapi');

const ENV_API_KEY = () => String(process.env.NVIDIA_API_KEY || '').trim();

const SAVE_SCRIPT = [
  "$ErrorActionPreference = 'Stop'",
  '[Console]::InputEncoding = New-Object System.Text.UTF8Encoding $false',
  '$payload = [Console]::In.ReadToEnd() | ConvertFrom-Json',
  '$secure = ConvertTo-SecureString -String $payload.apiKey -AsPlainText -Force',
  '$encrypted = ConvertFrom-SecureString -SecureString $secure',
  '[System.IO.File]::WriteAllText($env:AVENTURA_KEY_FILE, $encrypted, [System.Text.Encoding]::ASCII)'
].join('; ');

const LOAD_SCRIPT = [
  "$ErrorActionPreference = 'Stop'",
  '$encrypted = [System.IO.File]::ReadAllText($env:AVENTURA_KEY_FILE)',
  '$secure = ConvertTo-SecureString -String $encrypted',
  '$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)',
  'try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }'
].join('; ');

function runPowerShell(script, payload, filePath, action) {
  return new Promise((resolve, reject) => {
    if (process.platform !== 'win32') {
      reject(new Error('El guardado protegido de la clave requiere Windows.'));
      return;
    }

    const child = spawn('powershell.exe', [
      '-NoLogo',
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      script
    ], {
      windowsHide: true,
      env: { ...process.env, AVENTURA_KEY_FILE: filePath }
    });

    let output = '';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.on('error', () => reject(new Error(`No se pudo iniciar PowerShell para ${action} la clave.`)));
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Windows no pudo ${action} la clave protegida.`));
        return;
      }
      resolve(output);
    });
    child.stdin.end(JSON.stringify(payload));
  });
}

async function saveApiKey(apiKey, filePath) {
  if (process.env.VERCEL || ENV_API_KEY()) {
    throw new Error('En Vercel la clave se configura con la variable NVIDIA_API_KEY.');
  }
  const targetPath = filePath || KEY_FILE;
  await fs.promises.mkdir(path.dirname(targetPath), { recursive: true });
  await runPowerShell(SAVE_SCRIPT, { apiKey }, targetPath, 'guardar');
}

async function getApiKey(filePath) {
  if (ENV_API_KEY()) return ENV_API_KEY();
  const targetPath = filePath || KEY_FILE;
  if (!fs.existsSync(targetPath)) return '';
  return runPowerShell(LOAD_SCRIPT, {}, targetPath, 'leer');
}

function isConfigured(filePath) {
  if (ENV_API_KEY()) return true;
  return fs.existsSync(filePath || KEY_FILE);
}

module.exports = { KEY_FILE, saveApiKey, getApiKey, isConfigured };
