export function LunaPatients(enabled=false) {
  return `<link rel="stylesheet" href="/assets/asistente/asistente.css?v=2027-5">
<button type="button" id="virtual" aria-haspopup="dialog" aria-controls="assistant" aria-label="Asistente virtual" title="Conversar con el asistente virtual">
  <span aria-hidden="true" class="av-portrait"></span>
  <span class="av-tag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4-.9L3 21l1.5-4.5A9 9 0 1 1 21 11.5Z"/><path d="M8 10h8M8 14h5"/></svg>Asistente virtual</span>
</button>
<dialog id="assistant" aria-labelledby="as-label" data-available="${enabled}">
  <div class="av-bar">
    <div class="av-id"><strong id="as-label">Asistente virtual</strong><small id="av-mode">Clínica Dr. Mendoza</small></div>
    <button type="button" id="av-clear" aria-label="Borrar conversación" title="Borrar conversación" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6"/></svg></button>
    <button type="button" aria-label="Cerrar conversación" id="dismiss"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
  </div>
  <div class="av-body">
    <div id="av-scroll">
      <div id="av-intro">
        <div class="av-hero" aria-hidden="true"><span class="av-portrait"></span></div>
        <h2>¡Hola! ¿En qué puedo ayudarle?</h2>
      </div>
      <div id="av-log" role="log" aria-label="Conversación" aria-live="polite" aria-relevant="additions"></div>
      <p id="av-status" role="status"></p>
    </div>
    <div id="av-compose">
      <div id="av-voice" hidden>
        <p id="av-voice-note" role="status"></p>
        <div id="av-voice-actions">
          <button type="button" id="av-voice-cancel">Cancelar</button>
          <button type="button" id="av-voice-start" aria-describedby="av-voice-note">Empezar a dictar</button>
        </div>
      </div>
      <form id="av-form">
        <textarea id="ask" aria-label="Escriba su pregunta" placeholder="Su pregunta…" maxlength="400" rows="1" autocomplete="off" enterkeyhint="send" aria-describedby="av-note" required></textarea>
        <button type="button" id="av-mic" aria-label="Dictar pregunta" title="Dictar pregunta" aria-controls="av-voice" aria-expanded="false" hidden>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></svg>
        </button>
        <button type="submit" id="av-send" aria-label="Enviar pregunta"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button>
      </form>
      <p id="av-note">Evite compartir datos personales o médicos.</p>
    </div>
    <div id="av-menu">
      <nav id="av-shortcuts" aria-label="Accesos rápidos" hidden>
        <a href="/estudios.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 8V3h5m8 0h5v5m0 8v5h-5M8 21H3v-5M4 12h16"/><circle cx="12" cy="12" r="5"/></svg>Estudios de imagen</a>
        <a href="/laboratorio.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 3h10M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8"/></svg>Laboratorio clínico</a>
        <a href="/#sedes"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>Sedes y horarios</a>
      </nav>
      <div class="av-bottom">
        <button id="av-quick" type="button" aria-controls="av-shortcuts" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>Accesos rápidos</button>
        <button type="button" id="av-info" aria-controls="av-privacy" aria-expanded="false">Privacidad</button>
      </div>
      <p id="av-privacy" hidden></p>
    </div>
  </div>
</dialog>
<script src="/assets/asistente/asistente.js?v=2027-5" charset="utf-8" defer></script>`;
}
