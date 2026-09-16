const DEFAULT_META_API_VERSION = 'v23.0';
const DEFAULT_META_TEMPLATE_LANGUAGE = 'pt_BR';
const DEFAULT_META_TEMPLATE_PARAMETER_NAME = 'a';

function getMetaConfig() {
  const accessToken = String(process.env.META_WHATSAPP_ACCESS_TOKEN || '').trim();
  const phoneNumberId = String(process.env.META_WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const recipientPhone = String(process.env.META_WHATSAPP_RECIPIENT_PHONE || '')
    .replace(/\D/g, '');
  const apiVersion = String(
    process.env.META_WHATSAPP_API_VERSION || DEFAULT_META_API_VERSION,
  ).trim();
  const templateName = String(process.env.META_WHATSAPP_TEMPLATE_NAME || '').trim();
  const templateLanguage = String(
    process.env.META_WHATSAPP_TEMPLATE_LANGUAGE || DEFAULT_META_TEMPLATE_LANGUAGE,
  ).trim();
  const templateParameterName = String(
    process.env.META_WHATSAPP_TEMPLATE_PARAMETER_NAME || DEFAULT_META_TEMPLATE_PARAMETER_NAME,
  ).trim();

  if (
    !accessToken ||
    !phoneNumberId ||
    !recipientPhone ||
    !apiVersion ||
    !templateName ||
    !templateParameterName
  ) {
    return null;
  }

  return {
    accessToken,
    phoneNumberId,
    recipientPhone,
    apiVersion,
    templateName,
    templateLanguage,
    templateParameterName,
  };
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 10_000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

export function getWhatsAppEnvironmentStatus() {
  const configured = Boolean(getMetaConfig());

  return {
    configured,
    provider: 'meta',
    mode: 'whatsapp-cloud-api-template',
    templateConfigured: configured,
  };
}

function buildMetaUrl(config) {
  return `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;
}

function buildAppointmentMessage(appointment = {}) {
  return [
    'Novo agendamento confirmado!',
    `Nome: ${appointment.nome || '-'}`,
    `Serviço: ${appointment.servico || appointment.plano || '-'}`,
    `Data: ${appointment.data || '-'}`,
    `Horário: ${appointment.horario || '-'}`,
  ].filter(Boolean).join('\n');
}

function buildPlanDatesMessage({ name, plan, dates }) {
  const dateLines = dates
    .map((item, index) => {
      const label = item.label || `${index + 1}º atendimento`;
      const date = item.date || item.data || '';
      const time = item.time || item.horario || '';

      if (!date) {
        return '';
      }

      return `${label}: ${date}${time ? ` às ${time}` : ''}`;
    })
    .filter(Boolean)
    .join('\n');

  return `Novas datas confirmadas para o plano ${plan} de ${name}:\n${dateLines}`;
}

function buildReminderMessage(schedule = {}) {
  return [
    'Lembrete de atendimento!',
    `Cliente: ${schedule.nome || '-'}`,
    `Serviço: ${schedule.servico || schedule.plano || '-'}`,
    `Horário: ${schedule.horario || '-'}`,
  ].filter(Boolean).join('\n');
}

async function sendTemplateMessage(text) {
  const config = getMetaConfig();

  if (!config) {
    return {
      sent: false,
      skipped: true,
      reason: 'not-configured',
      provider: 'meta',
    };
  }

  const response = await fetchWithTimeout(buildMetaUrl(config), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${config.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: config.recipientPhone,
      type: 'template',
      template: {
        name: config.templateName,
        language: {
          code: config.templateLanguage,
        },
        components: [
          {
            type: 'body',
            parameters: [{
              type: 'text',
              parameter_name: config.templateParameterName,
              text,
            }],
          },
        ],
      },
    }),
  });
  const responseData = await response.json().catch(() => ({}));

  if (!response.ok) {
    const providerCode = responseData.error?.code ? ` Código ${responseData.error.code}.` : '';
    throw new Error(
      `Nao foi possivel enviar a notificacao do WhatsApp. HTTP ${response.status}.${providerCode}`,
    );
  }

  return {
    sent: true,
    provider: 'meta',
    mode: 'whatsapp-cloud-api-template',
    httpStatus: response.status,
    messageId: responseData.messages?.[0]?.id || '',
  };
}

export function isWhatsAppCallbackVerificationValid(receivedToken = '') {
  const expectedToken = String(process.env.META_WHATSAPP_VERIFY_TOKEN || '').trim();
  const received = String(receivedToken).trim();

  return Boolean(expectedToken && received && expectedToken === received);
}

export async function sendBarberWhatsAppNotification(appointment = {}) {
  return sendTemplateMessage(buildAppointmentMessage(appointment));
}

export async function sendBarberReminderWhatsAppNotification(schedule = {}) {
  return sendTemplateMessage(buildReminderMessage(schedule));
}

export async function sendPlanDatesWhatsAppNotification({ name, plan, dates = [] }) {
  const confirmedDates = dates.filter((item) => item?.date || item?.data);

  if (confirmedDates.length === 0) {
    return {
      sent: false,
      skipped: true,
      reason: 'no-dates',
    };
  }

  return sendTemplateMessage(
    buildPlanDatesMessage({
      name,
      plan,
      dates: confirmedDates,
    }),
  );
}
