import fs from 'node:fs/promises';
import path from 'node:path';

export interface PersistedSmsGatewayConfig {
  provider: 'arkesel';
  senderId: string;
  apiKey: string;
  testRecipientPhone: string;
  simulationMode: boolean;
  mutedUserIds: string[];
  updatedAt?: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const CONFIG_FILE = path.join(DATA_DIR, 'sms-gateway-config.json');

const DEFAULT_CONFIG: PersistedSmsGatewayConfig = {
  provider: 'arkesel',
  senderId: process.env['ARKESEL_SENDER_ID'] || 'DoorMaster',
  apiKey: process.env['ARKESEL_API_KEY'] || '',
  testRecipientPhone: '',
  simulationMode: false,
  mutedUserIds: [],
};

let cachedConfig: PersistedSmsGatewayConfig | null = null;

export async function getSmsGatewayConfig(): Promise<PersistedSmsGatewayConfig> {
  if (cachedConfig) return cachedConfig;
  try {
    const raw = await fs.readFile(CONFIG_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    cachedConfig = {
      ...DEFAULT_CONFIG,
      ...parsed,
      provider: 'arkesel',
      senderId: String(parsed?.senderId || DEFAULT_CONFIG.senderId).trim().slice(0, 11) || 'DoorMaster',
      apiKey: String(parsed?.apiKey ?? DEFAULT_CONFIG.apiKey).trim(),
      testRecipientPhone: String(parsed?.testRecipientPhone || '').trim(),
      simulationMode: Boolean(parsed?.simulationMode),
      mutedUserIds: Array.isArray(parsed?.mutedUserIds) ? parsed.mutedUserIds.map(String) : [],
    };
  } catch {
    cachedConfig = { ...DEFAULT_CONFIG };
  }
  return cachedConfig;
}

export async function saveSmsGatewayConfig(
  patch: Partial<PersistedSmsGatewayConfig>
): Promise<PersistedSmsGatewayConfig> {
  const current = await getSmsGatewayConfig();
  const next: PersistedSmsGatewayConfig = {
    provider: 'arkesel',
    senderId: String(patch.senderId !== undefined ? patch.senderId : current.senderId).trim().slice(0, 11) || 'DoorMaster',
    apiKey: String(patch.apiKey !== undefined ? patch.apiKey : current.apiKey).trim(),
    testRecipientPhone: String(patch.testRecipientPhone !== undefined ? patch.testRecipientPhone : current.testRecipientPhone).trim(),
    simulationMode: patch.simulationMode !== undefined ? Boolean(patch.simulationMode) : current.simulationMode,
    mutedUserIds: Array.isArray(patch.mutedUserIds) ? patch.mutedUserIds.map(String) : current.mutedUserIds,
    updatedAt: new Date().toISOString(),
  };
  cachedConfig = next;
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(CONFIG_FILE, JSON.stringify(next, null, 2), 'utf8');
  return next;
}
