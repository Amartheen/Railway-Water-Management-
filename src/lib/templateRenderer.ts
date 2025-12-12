// Template placeholders for telemetry data
export interface TelemetryData {
  coachId?: string;
  trainId?: string;
  waterLevel?: number;
  distance?: number;
  speed?: number;
  avgSpeed?: number;
  timeOnTrack?: number;
  fuelStatus?: string;
  timestamp?: string;
}

/**
 * Renders a template by replacing placeholders with actual data
 * Placeholders format: {{key}}
 */
export function renderTemplate(template: string, data: TelemetryData): string {
  const placeholders: Record<string, string | number | undefined> = {
    coachId: data.coachId,
    trainId: data.trainId,
    waterLevel: data.waterLevel,
    distance: data.distance,
    speed: data.speed,
    avgSpeed: data.avgSpeed,
    timeOnTrack: data.timeOnTrack,
    fuelStatus: data.fuelStatus,
    timestamp: data.timestamp || new Date().toISOString(),
  };

  let result = template;
  
  for (const [key, value] of Object.entries(placeholders)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, value?.toString() ?? 'N/A');
  }

  return result;
}

/**
 * Get available placeholders for templates
 */
export function getAvailablePlaceholders(): string[] {
  return [
    '{{coachId}}',
    '{{trainId}}',
    '{{waterLevel}}',
    '{{distance}}',
    '{{speed}}',
    '{{avgSpeed}}',
    '{{timeOnTrack}}',
    '{{fuelStatus}}',
    '{{timestamp}}',
  ];
}

/**
 * Validate a template string
 */
export function validateTemplate(template: string): { valid: boolean; invalidPlaceholders: string[] } {
  const validPlaceholders = getAvailablePlaceholders().map(p => p.replace(/[{}]/g, ''));
  const matches = template.match(/{{(\w+)}}/g) || [];
  const invalidPlaceholders: string[] = [];

  matches.forEach(match => {
    const key = match.replace(/[{}]/g, '');
    if (!validPlaceholders.includes(key)) {
      invalidPlaceholders.push(match);
    }
  });

  return {
    valid: invalidPlaceholders.length === 0,
    invalidPlaceholders,
  };
}
