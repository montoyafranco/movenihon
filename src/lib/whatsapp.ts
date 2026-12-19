const RAW_DEFAULT_NUMBER = '543513592220';
const BLOCKED_SPANISH_GROUP_ID = 'BX8QFfb9deIJMsNnsZp1XC';

const envNumber =
  typeof import.meta !== 'undefined' && import.meta.env
    ? (import.meta.env.PUBLIC_WHATSAPP_NUMBER as string | undefined)
    : undefined;

const cleanedEnvNumber = (envNumber ?? '').replace(/[^\d]/g, '');

export const WHATSAPP_NUMBER: string = cleanedEnvNumber || RAW_DEFAULT_NUMBER;

export const DEFAULT_COMMUNITY_INVITE_MSG =
  "Hi MoveNihon Team! I'd like to join the English Japan Working Holiday WhatsApp community.";

export function buildWhatsAppHref(message: string): string {
  const safeText = message.trim() || DEFAULT_COMMUNITY_INVITE_MSG;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(safeText)}`;
}

export function getCommunityWhatsAppHref(): string {
  const envGroupUrl =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.PUBLIC_WHATSAPP_COMMUNITY_URL as string | undefined)
      : undefined;

  const trimmed = (envGroupUrl ?? '').trim();
  if (
    trimmed.startsWith('https://') &&
    !trimmed.toLowerCase().includes(BLOCKED_SPANISH_GROUP_ID.toLowerCase())
  ) {
    return trimmed;
  }

  return buildWhatsAppHref(DEFAULT_COMMUNITY_INVITE_MSG);
}
