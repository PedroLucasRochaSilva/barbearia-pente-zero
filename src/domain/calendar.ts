import { business } from '@/config/business'
import { formatTime } from './time'
import type { Appointment, Minutes } from './types'

/** No iCalendar, barra invertida, ponto e vírgula e vírgula levam uma barra antes. */
const escape = (text: string) => text.replace(/[\\;,]/g, '\\$&')

/** Evento no formato iCalendar, aceito por Google Agenda, Apple e Outlook. */
export function appointmentToIcs(a: Appointment, stamp = new Date()): string {
  const at = (minutes: Minutes) => `${a.date.replaceAll('-', '')}T${formatTime(minutes).replace(':', '')}00`
  const { street, district, city, region } = business.address
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${business.name}//Agendamento//PT-BR`,
    'BEGIN:VEVENT',
    `UID:${a.id}`,
    `DTSTAMP:${stamp.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;TZID=${business.timeZone}:${at(a.start)}`,
    `DTEND;TZID=${business.timeZone}:${at(a.end)}`,
    `SUMMARY:${escape(`${a.serviceName} na ${business.name}`)}`,
    `DESCRIPTION:${escape(`Com ${a.barberName}. Código ${a.code}.`)}`,
    `LOCATION:${escape(`${street}, ${district}, ${city}, ${region}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
