export interface CrisisResource { id: string; kind: 'call' | 'text' | 'web'; label: string; value: string; available: string }
export interface ResourceRegistry { region: 'US'; version: string; reviewedAt: string; resources: CrisisResource[] }

export const bundledUsResourceRegistry: ResourceRegistry = {
  region: 'US', version: '2026-01-01', reviewedAt: '2026-01-01',
  resources: [
    { id: '988-call', kind: 'call', label: 'Call 988', value: '988', available: '24/7' },
    { id: '988-text', kind: 'text', label: 'Text 988', value: '988', available: '24/7' },
    { id: '911-call', kind: 'call', label: 'Call 911 for immediate danger', value: '911', available: '24/7' },
  ],
};
