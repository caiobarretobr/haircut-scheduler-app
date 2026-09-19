import { verifyAuthorizationHeader } from './_lib/auth.js';
import { SERVICES } from './_lib/constants.js';
import {
  createAppointment,
  createCanceledService,
  createFinishedService,
  deleteAppointment,
  listAppointments,
  listBlockedPeriods,
} from './_lib/firestore.js';
import { getCurrentReportMonthKey } from './_lib/reports.js';
import { methodNotAllowed, sendJson } from './_lib/response.js';
import { normalizePhone, validateAppointmentPayload } from './_lib/validation.js';
import { sendBarberWhatsAppNotification } from './_lib/whatsapp.js';

function getQueryValue(request, key) {
  const value = request.query?.[key];
  return Array.isArray(value) ? value[0] || '' : value || '';
}

async function notifyBarber(appointment) {
  try {
    const delivery = await sendBarberWhatsAppNotification(appointment);

    if (!delivery.sent) {
      console.warn('Notificacao de WhatsApp ignorada: provedor nao configurado.');
    }

    if (delivery.failed?.length) {
      console.warn('Algumas notificacoes de WhatsApp falharam:', delivery.failed);
    }

    return delivery;
  } catch (error) {
    console.error('Falha ao enviar notificacao de WhatsApp:', error);
    return { sent: false, error: error.message || 'Falha ao enviar WhatsApp.' };
  }
}

async function listAdminAppointments(request, response) {
  if (!verifyAuthorizationHeader(request.headers.authorization || '')) {
    return sendJson(response, 401, {
      message: 'Sua sessão administrativa expirou. Entre novamente para continuar.',
    });
  }

  try {
    const appointments = await listAppointments();
    appointments.sort((first, second) =>
      `${first.data} ${first.horario}`.localeCompare(`${second.data} ${second.horario}`),
    );

    return sendJson(response, 200, {
      appointments,
    });
  } catch (error) {
    return sendJson(response, 500, {
      message: error.message || 'Não foi possível carregar a agenda.',
    });
  }
}

async function createClientAppointment(request, response) {
  try {
    const body = request.body || {};
    const horario = String(body.horario ?? body.startTime ?? '').trim();
    const appointmentPayload = {
      ...body,
      horario,
    };
    const validationError = validateAppointmentPayload(appointmentPayload);

    if (validationError) {
      return sendJson(response, 400, {
        message: validationError,
      });
    }

    const appointments = await listAppointments();
    const blockedPeriods = await listBlockedPeriods();
    const hasConflict = appointments.some(
      (item) =>
        item.data === appointmentPayload.data &&
        item.horario === horario,
    );
    const hasBlockedDate = blockedPeriods.some(
      (item) => item.date === appointmentPayload.data && !item.time,
    );
    const hasBlockedTime = blockedPeriods.some(
      (item) =>
        item.date === appointmentPayload.data &&
        item.time === horario,
    );

    if (hasConflict) {
      return sendJson(response, 409, {
        message: 'Esse horário acabou de ser reservado. Escolha outro para continuar.',
      });
    }

    if (hasBlockedDate || hasBlockedTime) {
      return sendJson(response, 409, {
        message: 'Esse horário foi fechado pelo barbeiro. Escolha outra data ou horário.',
      });
    }

    const service = SERVICES[appointmentPayload.servico];
    const payload = {
      nome: String(appointmentPayload.nome || '').trim(),
      telefone: normalizePhone(String(appointmentPayload.telefone || '')),
      servico: service.id,
      data: String(appointmentPayload.data || '').trim(),
      horario,
      observacao: String(appointmentPayload.observacao || '').trim(),
      preco: service.preco,
      criadoEm: new Date().toISOString(),
    };

    const id = await createAppointment(payload);
    const whatsapp = await notifyBarber({ id, ...payload });

    return sendJson(response, 201, {
      id,
      whatsapp,
      message: 'Agendamento criado com sucesso.',
    });
  } catch (error) {
    return sendJson(response, 500, {
      message: error.message || 'Não foi possível criar o agendamento.',
    });
  }
}

async function updateAdminAppointment(request, response, id) {
  if (!verifyAuthorizationHeader(request.headers.authorization || '')) {
    return sendJson(response, 401, {
      message: 'Sua sessão administrativa expirou. Entre novamente para continuar.',
    });
  }

  if (!id) {
    return sendJson(response, 400, {
      message: 'Identificador do agendamento não informado.',
    });
  }

  try {
    const appointments = await listAppointments();
    const appointment = appointments.find((item) => item.id === id);

    if (!appointment) {
      return sendJson(response, 404, {
        message: 'Agendamento não encontrado.',
      });
    }

    if (request.method === 'PATCH') {
      const now = new Date().toISOString();
      await createFinishedService({
        id,
        appointmentId: id,
        nome: appointment.nome,
        servico: appointment.servico,
        data: appointment.data,
        horario: appointment.horario,
        preco: appointment.preco,
        finalizadoEm: now,
        reportMonth: getCurrentReportMonthKey(new Date(now)),
      });
      await deleteAppointment(id);

      return sendJson(response, 200, {
        message: 'Atendimento finalizado e enviado para o relatório mensal.',
      });
    }

    const now = new Date().toISOString();
    await createCanceledService({
      id,
      appointmentId: id,
      nome: appointment.nome,
      servico: appointment.servico,
      data: appointment.data,
      horario: appointment.horario,
      preco: appointment.preco,
      canceladoEm: now,
      reportMonth: getCurrentReportMonthKey(new Date(now)),
    });
    await deleteAppointment(id);

    return sendJson(response, 200, {
      message: 'Atendimento cancelado e removido da agenda.',
    });
  } catch (error) {
    return sendJson(response, 500, {
      message: error.message || 'Não foi possível atualizar o agendamento.',
    });
  }
}

export default async function handler(request, response) {
  const id = getQueryValue(request, 'id');

  if (id) {
    if (!['DELETE', 'PATCH'].includes(request.method)) {
      return methodNotAllowed(response);
    }

    return updateAdminAppointment(request, response, id);
  }

  if (request.method === 'GET') {
    return listAdminAppointments(request, response);
  }

  if (request.method === 'POST') {
    return createClientAppointment(request, response);
  }

  return methodNotAllowed(response);
}
