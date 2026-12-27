// Por voz solo hay dos tipos: tarea (por defecto) y entrenamiento.
// Convierte una frase dictada ("entrenamiento de piernas el viernes") en un
// evento de calendario: título, fecha y tipo. Todo en el navegador, sin IA.

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

export function toKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function addDays(base, n) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  d.setDate(d.getDate() + n)
  return d
}

// El reconocedor a veces devuelve "miercoles" sin tilde y con mayúsculas.
const strip = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export function speechSupported() {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition)
}

export function parseVoiceEvent(transcript, now = new Date()) {
  let text = ` ${transcript.normalize('NFC').trim()} `
  let date = null
  let type = null

  const cut = (regex) => {
    text = text.replace(regex, ' ')
  }

  // "por la mañana" es un momento del día, no el día siguiente.
  const hidden = text.replace(/\b(por|de|en|esta|a la)\s+(la\s+)?mañana\b/gi, ' ')

  if (/\bpasado mañana\b/i.test(hidden)) {
    date = addDays(now, 2)
    cut(/\bpasado mañana\b/i)
  } else if (/\bmañana\b/i.test(hidden)) {
    date = addDays(now, 1)
    // Quita solo la "mañana" que significa el día siguiente (sin lookbehind: Safari antiguo).
    text = text.replace(/\bmañana\b/gi, (match, offset, whole) =>
      /(por|de|en|esta)\s+(la\s+)?$/i.test(whole.slice(0, offset)) ? match : ' ',
    )
  } else if (/\bhoy\b/i.test(hidden)) {
    date = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    cut(/\bhoy\b/i)
  }

  if (!date) {
    // "15 de marzo" / "el 3 de enero"
    const m = text.match(new RegExp(`\\b(?:el\\s+)?(\\d{1,2})\\s+de\\s+(${MONTHS.join('|')})\\b`, 'i'))
    if (m) {
      const day = Number(m[1])
      const month = MONTHS.indexOf(m[2].toLowerCase())
      let candidate = new Date(now.getFullYear(), month, day)
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      if (candidate < todayStart) candidate = new Date(now.getFullYear() + 1, month, day)
      if (candidate.getDate() === day) {
        date = candidate
        cut(m[0])
      }
    }
  }

  if (!date) {
    // "el lunes", "este viernes", "el próximo martes"
    const plain = strip(text.toLowerCase())
    const names = WEEKDAYS.map(strip).join('|')
    const m = plain.match(new RegExp(`\\b(?:(?:el|este|proximo|el proximo|este proximo)\\s+)?(${names})\\b`))
    if (m) {
      const target = WEEKDAYS.map(strip).indexOf(m[1])
      let diff = (target - now.getDay() + 7) % 7
      if (diff === 0) diff = 7
      date = addDays(now, diff)
      // El texto original y `plain` tienen la misma longitud: se corta por posición.
      text = `${text.slice(0, m.index)} ${text.slice(m.index + m[0].length)}`
    }
  }

  if (!date) {
    // "el día 15", "el 20"
    const m = text.match(/\b(?:el\s+d[ií]a|el)\s+(\d{1,2})\b/i)
    if (m) {
      const day = Number(m[1])
      if (day >= 1 && day <= 31) {
        let candidate = new Date(now.getFullYear(), now.getMonth(), day)
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        if (candidate < todayStart) candidate = new Date(now.getFullYear(), now.getMonth() + 1, day)
        if (candidate.getDate() === day) {
          date = candidate
          cut(m[0])
        }
      }
    }
  }

  // Muletillas del principio: "apunta que tengo...", "añade un..."
  text = text
    .replace(/^\s*(?:por favor\s+)?(?:apunta|apúntame|apuntame|añade|añadir|pon|ponme|crea|recuérdame|recuerdame|agenda)\s+(?:que\s+)?(?:tengo\s+)?(?:(?:una|un|el|la)\b)?\s*/i, ' ')
    .replace(/^\s*(?:tengo|que tengo)\s+(?:(?:una|un|el|la)\b)?\s*/i, ' ')
    .replace(/\s+(?:para|en)\s*$/i, ' ')

  // La primera palabra puede ser la orden del tipo: "tarea comprar pan",
  // "entrenamiento piernas". También vale "... de tipo entrenamiento".
  const typed = text.match(/\b(?:de\s+)?tipo\s+(tarea|entrenamiento)\b/i)
  if (typed) {
    type = typed[1].toLowerCase()
    cut(typed[0])
  } else {
    const lead = text.match(/^\s*(tarea|entrenamiento|entreno)\b[\s:,.-]*(?:(?:de|del|para)\b\s*)?/i)
    if (lead) {
      type = lead[1].toLowerCase() === 'tarea' ? 'tarea' : 'entrenamiento'
      const rest = text.slice(lead[0].length).replace(/[\s.,;:!?¡¿]+$/g, '').trim()
      // Si solo dijo "entrenamiento", se queda esa palabra como título.
      if (rest) text = rest
    }
  }

  text = text
    .replace(/\s+/g, ' ')
    .replace(/[\s.,;:!?¡¿]+$/g, '')
    .trim()

  const title = text ? text.charAt(0).toUpperCase() + text.slice(1) : ''
  return { title, date: date ? toKey(date) : null, type }
}
