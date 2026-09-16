import { verifyAuthorizationHeader } from '../_lib/auth.js';
import { getPublicVapidKey, getPushEnvironmentStatus } from '../_lib/push.js';
import { methodNotAllowed, sendJson } from '../_lib/response.js';
import {
  getWhatsAppEnvironmentStatus,
  isWhatsAppCallbackVerificationValid,
  sendBarberWhatsAppNotification,
} from '../_lib/whatsapp.js';

function getQueryValue(request, key) {
  const aliases = {
    'hub.mode': ['hub.mode', 'hub_mode'],
    'hub.verify_token': ['hub.verify_token', 'hub_verify_token'],
    'hub.challenge': ['hub.challenge', 'hub_challenge'],
  };
  const value = (aliases[key] || [key])
    .map((name) => request.query?.[name])
    .find((item) => item !== undefined);

  return Array.isArray(value) ? value[0] || '' : value || '';
}

function isCallbackRequest(request) {
  return (
    getQueryValue(request, 'callback') === '1' ||
    Boolean(
      getQueryValue(request, 'hub.mode') ||
        getQueryValue(request, 'hub.verify_token') ||
        getQueryValue(request, 'hub.challenge'),
    )
  );
}

function collectMessageStatuses(value, statuses = []) {
  if (!value || typeof value !== 'object' || statuses.length >= 20) {
    return statuses;
  }

  if (value.status && value.id) {
    statuses.push({
      id: String(value.id),
      status: String(value.status),
      timestamp: value.timestamp ? String(value.timestamp) : '',
      errorCode: value.errors?.[0]?.code ? String(value.errors[0].code) : '',
    });
  }

  Object.values(value).forEach((child) => {
    if (child && typeof child === 'object') {
      collectMessageStatuses(child, statuses);
    }
  });

  return statuses;
}

function handleWhatsAppCallback(request, response) {
  if (request.method === 'GET') {
    const mode = getQueryValue(request, 'hub.mode');
    const verifyToken = getQueryValue(request, 'hub.verify_token');
    const challenge = getQueryValue(request, 'hub.challenge');

    if (
      mode !== 'subscribe' ||
      !challenge ||
      !isWhatsAppCallbackVerificationValid(verifyToken)
    ) {
      return sendJson(response, 403, {
        message: 'Verificação do callback do WhatsApp recusada.',
      });
    }

    return response.status(200).send(challenge);
  }

  if (request.method === 'POST') {
    const body = request.body && typeof request.body === 'object' ? request.body : {};
    const entries = Array.isArray(body.entry) ? body.entry : [];
    const validEvent =
      body.object === 'whatsapp_business_account' &&
      entries.length > 0 &&
      entries.every((entry) => entry && typeof entry === 'object');
    const statuses = collectMessageStatuses(body);

    console.info('Callback do WhatsApp recebido.', {
      object: body.object || 'unknown',
      entries: entries.length,
      validEvent,
      statuses,
    });

    return sendJson(response, 200, { received: true });
  }

  return methodNotAllowed(response);
}

async function sendWhatsAppTest(response) {
  try {
    const delivery = await sendBarberWhatsAppNotification({
      id: 'diagnostico',
      nome: 'Teste Barber GS',
      telefone: 'Nao informado',
      servico: 'diagnostico',
      data: new Date().toISOString().slice(0, 10),
      horario: new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'America/Recife',
      }),
      observacao: 'Mensagem de teste enviada pelo painel administrativo.',
    });

    return sendJson(response, 200, {
      whatsapp: getWhatsAppEnvironmentStatus(),
      delivery,
    });
  } catch (error) {
    return sendJson(response, 500, {
      whatsapp: getWhatsAppEnvironmentStatus(),
      message: error.message || 'Não foi possível enviar o teste de WhatsApp.',
    });
  }
}

export default async function handler(request, response) {
  if (isCallbackRequest(request)) {
    return handleWhatsAppCallback(request, response);
  }

  if (!['GET', 'POST'].includes(request.method)) {
    return methodNotAllowed(response);
  }

  const authorizationHeader = request.headers.authorization || '';

  if (request.method === 'GET' && !authorizationHeader) {
    try {
      return sendJson(response, 200, {
        publicKey: getPublicVapidKey(),
      });
    } catch (error) {
      return sendJson(response, 500, {
        message: error.message || 'Não foi possível carregar a chave de notificação.',
      });
    }
  }

  if (!verifyAuthorizationHeader(authorizationHeader)) {
    return sendJson(response, 401, {
      message: 'Sua sessão administrativa expirou. Entre novamente para continuar.',
    });
  }

  if (request.method === 'POST') {
    return sendWhatsAppTest(response);
  }

  try {
    return sendJson(response, 200, {
      status: getPushEnvironmentStatus(),
      whatsapp: getWhatsAppEnvironmentStatus(),
    });
  } catch (error) {
    return sendJson(response, 500, {
      message: error.message || 'Não foi possível verificar as notificações.',
    });
  }
}
