const DEFAULT_META_API_VERSION = 'v26.0';
const DEFAULT_META_TEMPLATE_LANGUAGE = 'pt_BR';
const DEFAULT_META_TEMPLATE_PARAMETER_NAME = 'a';
const DEFAULT_META_RECIPIENT_PHONES = ['558199367398', '558193796278'];

function getMetaConfig() {
  const accessToken = String(process.env.META_WHATSAPP_ACCESS_TOKEN || '').trim();
  const phoneNumberId = String(process.env.META_WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const configuredRecipientPhones = String(
    process.env.META_WHATSAPP_RECIPIENT_PHONES || '',
  )
    .split(',')
    .map((phone) => phone.replace(/\D/g, ''))
    .filter(Boolean);
  const legacyRecipientPhone = String(process.env.META_WHATSAPP_RECIPIENT_PHONE || '')
    .replace(/\D/g, '');
  const recipientPhones = configuredRecipientPhones.length > 0
    ? [...new Set(configuredRecipientPhones)]
    : legacyRecipientPhone
      ? [...new Set([legacyRecipientPhone, ...DEFAULT_META_RECIPIENT_PHONES])]
      : DEFAULT_META_RECIPIENT_PHONES;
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
    recipientPhones.length === 0 ||
    !apiVersion ||
    !templateName
  ) {
    return null;
  }

  if (!/^\d+$/.test(phoneNumberId)) {
    return null;
  }

  return {
    accessToken,
    phoneNumberId,
    recipientPhones,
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
  const config = getMetaConfig();
  const configured = Boolean(config);

  return {
    configured,
    provider: 'meta',
    mode: 'whatsapp-cloud-api-template',
    templateConfigured: configured,
    phoneNumberIdConfigured: Boolean(
      String(process.env.META_WHATSAPP_PHONE_NUMBER_ID || '').trim(),
    ),
    recipientPhoneConfigured: Boolean(
      String(
        process.env.META_WHATSAPP_RECIPIENT_PHONES ||
          process.env.META_WHATSAPP_RECIPIENT_PHONE || '',
      )
        .split(',')
        .some((phone) => phone.replace(/\D/g, '')),
    ),
      recipientCount: config?.recipientPhones.length || 0,
  };
}

function buildMetaUrl(config) {
  const url = new URL(`https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`);
  return url.href;
}

function buildTemplateParameterName(baseName = 'a', index = 0) {
  const normalizedBase = String(baseName || 'a').trim();

  if (!normalizedBase) {
    return 'a';
  }

  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  const baseIndex = alphabet.indexOf(normalizedBase.toLowerCase());

  if (baseIndex >= 0) {
    const nextIndex = baseIndex + index;
    if (nextIndex < alphabet.length) {
      return alphabet[nextIndex];
    }

    return `${normalizedBase}${index + 1}`;
  }

  return `${normalizedBase}${index === 0 ? '' : index + 1}`;
}

function buildTemplateParameters(config, values = []) {
  const safeValues = values.filter((value) => value !== undefined && value !== null && value !== '');

  if (safeValues.length === 0) {
    return [{ type: 'text', text: '' }];
  }

  const parameterName = config.templateParameterName || 'a';

  return safeValues.map((value, index) => ({
    type: 'text',
    parameter_name: buildTemplateParameterName(parameterName, index),
    text: String(value),
  }));
}

function buildAppointmentMessage(appointment = {}) {
  return [
    appointment.nome || '-',
    appointment.servico || appointment.plano || '-',
    appointment.data || '-',
    appointment.horario || '-',
  ];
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

  return [
    name || '-',
    plan || '-',
    dateLines || '-',
  ];
}

function buildReminderMessage(schedule = {}) {
  return [
    schedule.nome || '-',
    schedule.servico || schedule.plano || '-',
    schedule.horario || '-',
  ];
}

async function sendTemplateMessageToRecipient(config, parameters, recipientPhone) {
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
      to: recipientPhone,
      type: 'template',
      template: {
        name: config.templateName,
        language: {
          code: config.templateLanguage,
        },
        components: [
          {
            type: 'body',
            parameters,
          },
        ],
      },
    }),
  });
  const responseData = await response.json().catch(() => ({}));

  if (!response.ok) {
    const providerError = responseData.error || {};
    const providerCode = providerError.code ? ` Código ${providerError.code}.` : '';
    const providerMessage = providerError.message ? ` ${providerError.message}` : '';
    const invalidPhoneNumberId =
      providerError.code === 100 && /object with id/i.test(providerError.message || '');
    const configurationHint = invalidPhoneNumberId
      ? ' Confira META_WHATSAPP_PHONE_NUMBER_ID: ele deve ser o Phone Number ID do número remetente na Meta, não o telefone, o WABA ID ou o Business ID.'
      : '';
    throw new Error(
      `HTTP ${response.status}.${providerCode}${providerMessage}${configurationHint}`,
    );
  }

  return {
    recipientPhone,
    messageId: responseData.messages?.[0]?.id || '',
  };
}

async function sendTemplateMessage(data) {
  const config = getMetaConfig();

  if (!config) {
    return {
      sent: false,
      skipped: true,
      reason: 'not-configured',
      provider: 'meta',
    };
  }

  const templateValues = Array.isArray(data) ? data : [data];
  const parameters = buildTemplateParameters(config, templateValues);

  const deliveries = await Promise.allSettled(
    config.recipientPhones.map((recipientPhone) =>
      sendTemplateMessageToRecipient(config, parameters, recipientPhone),
    ),
  );
  const sent = deliveries
    .filter((delivery) => delivery.status === 'fulfilled')
    .map((delivery) => delivery.value);
  const failed = deliveries
    .map((delivery, index) => ({ delivery, index }))
    .filter(({ delivery }) => delivery.status === 'rejected')
    .map(({ delivery, index }) => ({
      recipientPhone: config.recipientPhones[index],
      error: delivery.reason?.message || 'Falha ao enviar mensagem.',
    }));

  if (sent.length === 0) {
    throw new Error(
      `Nao foi possivel enviar a notificacao do WhatsApp para nenhum destinatario. ${failed.map((item) => `${item.recipientPhone}: ${item.error}`).join(' | ')}`,
    );
  }

  return {
    sent: true,
    provider: 'meta',
    mode: 'whatsapp-cloud-api-template',
    recipients: sent.map((delivery) => delivery.recipientPhone),
    messageIds: sent.map((delivery) => delivery.messageId).filter(Boolean),
    failed,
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
