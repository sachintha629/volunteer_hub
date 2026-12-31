import { VolunteerOpportunity } from '../types/navigation';

export interface QRPassPayload {
  app: 'VolunteerHub';
  pass: string;
  sid: string;
  event: string;
  hrs: number;
  status: 'READY' | 'CHECKED_IN';
}

export function buildPassId(studentId: string, opportunityId: string): string {
  const sidPart = studentId.replace(/[^A-Za-z0-9]/g, '').slice(-4).toUpperCase() || '0000';
  const oppPart = opportunityId.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(-6) || 'EVENT';
  return `VH-2026-${sidPart}-${oppPart}`;
}

export function buildQRPassPayload(params: {
  passId: string;
  studentId: string;
  opportunityId: string;
  creditHours: number;
  isCheckedIn: boolean;
}): string {
  const payload: QRPassPayload = {
    app: 'VolunteerHub',
    pass: params.passId,
    sid: params.studentId,
    event: params.opportunityId,
    hrs: params.creditHours,
    status: params.isCheckedIn ? 'CHECKED_IN' : 'READY',
  };
  return JSON.stringify(payload);
}

export function parseQRPassInput(
  rawInput: string,
  studentId: string,
  opportunities: VolunteerOpportunity[]
):
  | { valid: true; opportunity: VolunteerOpportunity; passId: string; source: 'json' | 'passId' }
  | { valid: false; reason: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, reason: 'No QR data or Pass ID provided.' };
  }

  // Case 1: Full VolunteerHub JSON QR code payload
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as Partial<QRPassPayload>;
      if (parsed.app !== 'VolunteerHub' || typeof parsed.event !== 'string') {
        return {
          valid: false,
          reason: 'This QR code is not a valid VolunteerHub attendance pass.',
        };
      }
      const opp = opportunities.find((o) => o.id === parsed.event);
      if (!opp) {
        return {
          valid: false,
          reason: `Shift "${parsed.event}" was not found in active events.`,
        };
      }
      return {
        valid: true,
        opportunity: opp,
        passId:
          typeof parsed.pass === 'string'
            ? parsed.pass
            : buildPassId(parsed.sid || studentId, opp.id),
        source: 'json',
      };
    } catch {
      return { valid: false, reason: 'Invalid JSON format inside QR payload.' };
    }
  }

  // Case 2: Manual Pass ID (e.g., VH-2026-S865-OPP1)
  const upper = trimmed.toUpperCase();
  const matched = opportunities.find(
    (opp) => buildPassId(studentId, opp.id).toUpperCase() === upper
  );
  if (matched) {
    return {
      valid: true,
      opportunity: matched,
      passId: buildPassId(studentId, matched.id),
      source: 'passId',
    };
  }

  return {
    valid: false,
    reason: `Pass ID "${trimmed}" did not match any registered shift.`,
  };
}
