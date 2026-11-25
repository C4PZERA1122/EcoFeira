import { FairLocation } from '../types';

export const FAIR_AUTO_CLOSE_HOUR = 13; // 13:00 em cada fuso horário local

export const STATE_TIMEZONE_MAP: Record<string, { timeZone: string; label: string }> = {
  AC: { timeZone: 'America/Rio_Branco', label: 'Fuso do Acre (UTC-5)' },
  AM: { timeZone: 'America/Manaus', label: 'Fuso do Amazonas (UTC-4)' },
  RR: { timeZone: 'America/Boa_Vista', label: 'Fuso de Roraima (UTC-4)' },
  RO: { timeZone: 'America/Porto_Velho', label: 'Fuso de Rondônia (UTC-4)' },
  MT: { timeZone: 'America/Cuiaba', label: 'Fuso de Mato Grosso (UTC-4)' },
  MS: { timeZone: 'America/Campo_Grande', label: 'Fuso de Mato Grosso do Sul (UTC-4)' },
  SP: { timeZone: 'America/Sao_Paulo', label: 'Horário de Brasília (UTC-3)' },
  RJ: { timeZone: 'America/Sao_Paulo', label: 'Horário de Brasília (UTC-3)' },
  MG: { timeZone: 'America/Sao_Paulo', label: 'Horário de Brasília (UTC-3)' },
  ES: { timeZone: 'America/Sao_Paulo', label: 'Horário de Brasília (UTC-3)' },
  PR: { timeZone: 'America/Sao_Paulo', label: 'Horário de Brasília (UTC-3)' },
  SC: { timeZone: 'America/Sao_Paulo', label: 'Horário de Brasília (UTC-3)' },
  RS: { timeZone: 'America/Sao_Paulo', label: 'Horário de Brasília (UTC-3)' },
  DF: { timeZone: 'America/Sao_Paulo', label: 'Horário de Brasília (UTC-3)' },
  GO: { timeZone: 'America/Sao_Paulo', label: 'Horário de Brasília (UTC-3)' },
  TO: { timeZone: 'America/Araguaina', label: 'Horário de Brasília (UTC-3)' },
  BA: { timeZone: 'America/Bahia', label: 'Horário de Brasília (UTC-3)' },
  PE: { timeZone: 'America/Recife', label: 'Horário de Brasília (UTC-3)' },
  CE: { timeZone: 'America/Fortaleza', label: 'Horário de Brasília (UTC-3)' },
  RN: { timeZone: 'America/Fortaleza', label: 'Horário de Brasília (UTC-3)' },
  PB: { timeZone: 'America/Fortaleza', label: 'Horário de Brasília (UTC-3)' },
  PI: { timeZone: 'America/Fortaleza', label: 'Horário de Brasília (UTC-3)' },
  MA: { timeZone: 'America/Fortaleza', label: 'Horário de Brasília (UTC-3)' },
  AL: { timeZone: 'America/Maceio', label: 'Horário de Brasília (UTC-3)' },
  SE: { timeZone: 'America/Maceio', label: 'Horário de Brasília (UTC-3)' },
  PA: { timeZone: 'America/Belem', label: 'Horário de Brasília (UTC-3)' },
  AP: { timeZone: 'America/Belem', label: 'Horário de Brasília (UTC-3)' },
};

export interface FairLocalTimeInfo {
  timeZone: string;
  timeZoneLabel: string;
  hour: number;
  minute: number;
  formattedTime: string;
  dateKey: string; // YYYY-MM-DD in fair's local timezone
  isPastClosingTime: boolean;
}

export function getFairLocalTimeInfo(stateUf?: string, referenceDate: Date = new Date()): FairLocalTimeInfo {
  const uf = (stateUf || 'MT').toUpperCase();
  const tzEntry = STATE_TIMEZONE_MAP[uf] || {
    timeZone: 'America/Sao_Paulo',
    label: 'Horário de Brasília (UTC-3)',
  };

  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: tzEntry.timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const parts = formatter.formatToParts(referenceDate);
    const map: Record<string, string> = {};
    for (const p of parts) {
      if (p.type !== 'literal') {
        map[p.type] = p.value;
      }
    }

    const rawHour = Number(map.hour ?? '0');
    const hour = rawHour === 24 ? 0 : rawHour;
    const minute = Number(map.minute ?? '0');
    const dateKey = `${map.year || '2026'}-${map.month || '01'}-${map.day || '01'}`;
    const formattedTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

    return {
      timeZone: tzEntry.timeZone,
      timeZoneLabel: tzEntry.label,
      hour,
      minute,
      formattedTime,
      dateKey,
      isPastClosingTime: hour >= FAIR_AUTO_CLOSE_HOUR,
    };
  } catch {
    const hour = referenceDate.getHours();
    const minute = referenceDate.getMinutes();
    const dateKey = referenceDate.toISOString().slice(0, 10);
    return {
      timeZone: 'America/Sao_Paulo',
      timeZoneLabel: tzEntry.label,
      hour,
      minute,
      formattedTime: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      dateKey,
      isPastClosingTime: hour >= FAIR_AUTO_CLOSE_HOUR,
    };
  }
}

/**
 * Applies the automatic 13:00 closing rule in the fair's local timezone.
 * If it is >= 13:00 in the fair's state timezone and a farmer did not explicitly reopen it
 * after 13:00 today, the fair automatically transitions to 'encerrada'.
 */
export function evaluateFairAutoClose(fair: FairLocation, now: Date = new Date()): FairLocation {
  const localNow = getFairLocalTimeInfo(fair.state, now);

  if (!localNow.isPastClosingTime) {
    // Clear previous day's auto-close marker if it's currently open before 13:00
    if (fair.status !== 'encerrada' && fair.autoClosedReason) {
      const { autoClosedReason: _removed, ...rest } = fair;
      return rest;
    }
    return fair;
  }

  // Check if a farmer explicitly set this fair open AFTER 13:00 on the exact same local date
  let wasManuallyOpenedAfter13hToday = false;
  if (fair.status !== 'encerrada' && fair.statusUpdatedAt && fair.statusUpdatedBy && !fair.autoClosedReason) {
    const updatedDate = new Date(fair.statusUpdatedAt);
    if (!Number.isNaN(updatedDate.getTime())) {
      const updatedLocal = getFairLocalTimeInfo(fair.state, updatedDate);
      if (updatedLocal.dateKey === localNow.dateKey && updatedLocal.hour >= FAIR_AUTO_CLOSE_HOUR) {
        wasManuallyOpenedAfter13hToday = true;
      }
    }
  }

  if (fair.status !== 'encerrada' && !wasManuallyOpenedAfter13hToday) {
    return {
      ...fair,
      status: 'encerrada',
      autoClosedReason: `Fechada automaticamente às 13h00 (${localNow.timeZoneLabel})`,
    };
  }

  return fair;
}
