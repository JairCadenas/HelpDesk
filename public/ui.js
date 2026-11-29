/* ==========================================================================
   Help Desk FIF — utilidades de interfaz compartidas
   Iconos (Lucide, ISC), escape de HTML, formato, badges, toasts,
   drawer/modal accesibles, sidebar colapsable y helpers de incidencias.
   ========================================================================== */

/* ---------- Iconos Lucide (trazos 24×24) ---------- */
const ICONS = {
    'headset': '<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M21 16v2a4 4 0 0 1-4 4h-5"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-up': '<path d="m18 15-6-6-6 6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevrons-left': '<path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/>',
    'arrow-up-down': '<path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'inbox': '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'user-check': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
    'user-x': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="17" x2="22" y1="8" y2="13"/><line x1="22" x2="17" y1="8" y2="13"/>',
    'user-plus': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
    'lock': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    'eye': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
    'alert-circle': '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
    'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    'circle-dot': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/>',
    'upload-cloud': '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/>',
    'file': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    'image': '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    'paperclip': '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
    'trash': '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    'menu': '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    'layout-list': '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/><path d="M14 4h7"/><path d="M14 9h7"/><path d="M14 15h7"/><path d="M14 20h7"/>',
    'flag': '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
    'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    'calendar': '<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
    'tag': '<path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/>',
    'loader': '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
    'check': '<polyline points="20 6 9 17 4 12"/>',
    'building': '<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
    'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
    'message-square': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    'history': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    'clipboard-list': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
    'camera': '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    'activity': '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3"/>',
    'graduation-cap': '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    'send': '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    'save': '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    'sparkles': '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>'
};

function icon(name, cls = '') {
    const body = ICONS[name] || ICONS['circle-dot'];
    return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
}

/** Sustituye <i data-icon="nombre"> por el SVG correspondiente. */
function hydrateIcons(root = document) {
    root.querySelectorAll('i[data-icon]').forEach(el => {
        const tpl = document.createElement('template');
        tpl.innerHTML = icon(el.dataset.icon, el.className || '');
        el.replaceWith(tpl.content.firstChild);
    });
}
document.addEventListener('DOMContentLoaded', () => hydrateIcons());

/* ---------- Texto y formato ---------- */
function esc(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function fmtDateTime(d) {
    const date = new Date(d);
    if (isNaN(date)) return '—';
    return date.toLocaleString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function fmtDate(d) {
    const date = new Date(d);
    if (isNaN(date)) return '—';
    return date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}
function fmtSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
}

/* ---------- Estado y prioridad ---------- */
const ESTADOS = ['Abierto', 'En atención', 'Resuelto'];
const PRIORIDADES = ['Baja', 'Media', 'Alta'];
const PRIO_NONE = '__none';
const PRIO_LABEL_NONE = 'Sin asignar';

function estadoClass(estado) {
    if (estado === 'Abierto') return 'status-abierto';
    if (estado === 'En atención') return 'status-atencion';
    if (estado === 'Resuelto') return 'status-resuelto';
    return '';
}
function statusBadge(estado) {
    return `<span class="badge ${estadoClass(estado)}">${esc(estado || '—')}</span>`;
}

/** Devuelve 'Baja' | 'Media' | 'Alta' o null cuando la prioridad está pendiente. */
function normPrioridad(p) {
    return PRIORIDADES.includes(p) ? p : null;
}
function prioRank(p) {
    const n = normPrioridad(p);
    return n ? PRIORIDADES.indexOf(n) + 1 : 0;
}
function prioTag(p) {
    const n = normPrioridad(p);
    const cls = n ? `prio-${n.toLowerCase()}` : 'prio-none';
    const label = n || PRIO_LABEL_NONE;
    return `<span class="prio ${cls}" title="Prioridad: ${label}"><span class="prio-bars" aria-hidden="true"><i></i><i></i><i></i></span>${label}</span>`;
}

/* ---------- Ubicación dentro de la descripción ----------
   El backend sólo tiene "descripcion". La ubicación se antepone como
   "Ubicación: …" seguida de una línea en blanco; los registros antiguos
   se muestran íntegros como descripción. */
const UBICACION_PREFIX = 'Ubicación: ';
function componerDescripcion(ubicacion, descripcion) {
    const u = (ubicacion || '').trim();
    const d = (descripcion || '').trim();
    return u ? `${UBICACION_PREFIX}${u}\n\n${d}` : d;
}
function separarDescripcion(texto) {
    const t = String(texto || '');
    if (t.startsWith(UBICACION_PREFIX)) {
        const idx = t.indexOf('\n');
        if (idx > -1) {
            return { ubicacion: t.slice(UBICACION_PREFIX.length, idx).trim(), descripcion: t.slice(idx).trim() };
        }
    }
    return { ubicacion: '', descripcion: t };
}

/* ---------- Bloques de detalle ---------- */
function isImage(name) { return /\.(png|jpe?g|gif|webp|bmp|svg|heic|avif)$/i.test(name || ''); }

function evidenciasHTML(evidencias) {
    if (!evidencias || evidencias.length === 0) {
        return `<p class="muted" style="font-size:var(--fs-sm)">Sin archivos adjuntos.</p>`;
    }
    return `<div class="attachments">${evidencias.map(ev => {
        const nombre = ev.nombre_archivo || 'archivo';
        const thumb = isImage(nombre) || isImage(ev.ruta_archivo)
            ? `<img src="${esc(ev.ruta_archivo)}" alt="" loading="lazy">`
            : icon('file-text');
        return `<a class="attachment" href="${esc(ev.ruta_archivo)}" target="_blank" rel="noopener">
            <span class="attachment-thumb">${thumb}</span>
            <span class="attachment-name">${esc(nombre)}</span>
            ${icon('external-link', 'ico-sm')}
            <span class="sr-only">(se abre en una pestaña nueva)</span>
        </a>`;
    }).join('')}</div>`;
}

const PRIO_TRACE_RE = /^\[Prioridad:\s*(Sin asignar|Baja|Media|Alta)\s*(?:→|->)\s*(Sin asignar|Baja|Media|Alta)\]\s*/i;

function extraerCambioPrioridad(s) {
    const raw = String(s.comentario || '');
    const m = raw.match(PRIO_TRACE_RE);
    if ('prioridad_nueva' in s && (s.prioridad_nueva || null) !== (s.prioridad_anterior || null)) {
        return {
            anterior: s.prioridad_anterior,
            nueva: s.prioridad_nueva,
            comentario: m ? raw.slice(m[0].length).trim() : raw
        };
    }
    if (m) {
        return {
            anterior: normPrioridad(m[1]),
            nueva: normPrioridad(m[2]),
            comentario: raw.slice(m[0].length).trim()
        };
    }
    return { anterior: null, nueva: null, sinCambio: true, comentario: raw };
}

function timelineHTML(seguimientos) {
    if (!seguimientos || seguimientos.length === 0) {
        return `<p class="muted" style="font-size:var(--fs-sm)">Aún no hay movimientos registrados.</p>`;
    }
    return `<ol class="timeline">${seguimientos.map(s => {
        const info = extraerCambioPrioridad(s);
        return `
        <li class="tl-item ${estadoClass(s.estado_registrado)}">
            <span class="tl-dot" aria-hidden="true"></span>
            <div>
                <div class="tl-head">
                    <strong>${esc(s.autor || 'Sistema')}</strong>
                    ${s.estado_registrado ? statusBadge(s.estado_registrado) : ''}
                    <time datetime="${esc(s.fecha_movimiento)}">${fmtDateTime(s.fecha_movimiento)}</time>
                </div>
                ${!info.sinCambio ? `
                <p class="tl-body tl-change">Prioridad: ${prioTag(info.anterior)} ${icon('arrow-right', 'ico-sm')} ${prioTag(info.nueva)}</p>` : ''}
                ${info.comentario ? `<p class="tl-body">${esc(info.comentario)}</p>` : ''}
            </div>
        </li>`;
    }).join('')}</ol>`;
}

function stateHTML({ type = 'empty', title, text, action }) {
    const ico = type === 'error' ? 'alert-triangle' : (type === 'search' ? 'search' : 'inbox');
    return `<div class="state ${type === 'error' ? 'state-error' : ''}" role="${type === 'error' ? 'alert' : 'status'}">
        <span class="state-ico">${icon(ico, 'ico-lg')}</span>
        <h3>${esc(title)}</h3>
        ${text ? `<p>${esc(text)}</p>` : ''}
        ${action ? `<button type="button" class="btn btn-secondary btn-sm" data-action="${esc(action.id)}">${action.icon ? icon(action.icon, 'ico-sm') : ''}<span>${esc(action.label)}</span></button>` : ''}
    </div>`;
}

function skeletonRows(cols, rows = 6) {
    const widths = ['60%', '85%', '50%', '70%', '40%', '55%', '45%', '65%'];
    return Array.from({ length: rows }, () => `<tr class="skeleton-row" aria-hidden="true">${
        Array.from({ length: cols }, (_, i) => `<td><span class="skeleton" style="width:${widths[(i + rows) % widths.length]}"></span></td>`).join('')
    }</tr>`).join('');
}

/* ---------- Toasts ---------- */
function toast(message, { type = 'info', title, timeout = 4500 } = {}) {
    let region = document.getElementById('toast-region');
    if (!region) {
        region = document.createElement('div');
        region.id = 'toast-region';
        region.className = 'toast-region';
        region.setAttribute('aria-live', 'polite');
        region.setAttribute('aria-atomic', 'false');
        document.body.appendChild(region);
    }
    const ico = type === 'success' ? 'check-circle' : type === 'error' ? 'alert-circle' : 'info';
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML = `${icon(ico)}<div class="toast-body">${title ? `<strong>${esc(title)}</strong>` : ''}<span>${esc(message)}</span></div>
        <button type="button" class="toast-close" aria-label="Cerrar notificación">${icon('x', 'ico-sm')}</button>`;
    const close = () => {
        el.classList.add('is-leaving');
        setTimeout(() => el.remove(), 200);
    };
    el.querySelector('.toast-close').addEventListener('click', close);
    region.appendChild(el);
    if (timeout) setTimeout(close, timeout);
    return close;
}

/* ---------- Botones con estado de carga ---------- */
function setLoading(btn, loading) {
    if (!btn) return;
    if (!btn.querySelector('.spinner')) btn.insertAdjacentHTML('beforeend', icon('loader', 'spinner'));
    btn.classList.toggle('is-loading', loading);
    btn.disabled = loading;
    btn.setAttribute('aria-busy', loading ? 'true' : 'false');
}

/* ---------- Focus trap para drawer/modal ---------- */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function trapFocus(container, e) {
    if (e.key !== 'Tab') return;
    const items = [...container.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ---------- Drawer lateral ---------- */
const Drawer = {
    el: null, overlay: null, lastFocus: null, onClose: null,
    init() {
        this.el = document.getElementById('drawer');
        this.overlay = document.getElementById('drawer-overlay');
        if (!this.el) return;
        this.overlay.addEventListener('click', () => this.close());
        this.el.addEventListener('keydown', e => {
            if (e.key === 'Escape') { e.stopPropagation(); this.close(); }
            trapFocus(this.el, e);
        });
        this.el.addEventListener('click', e => { if (e.target.closest('[data-drawer-close]')) this.close(); });
    },
    get isOpen() { return this.el?.classList.contains('is-open'); },
    open(html) {
        if (!this.isOpen) this.lastFocus = document.activeElement;
        this.el.innerHTML = html;
        hydrateIcons(this.el);
        this.el.classList.add('is-open');
        this.overlay.classList.add('is-open');
        this.el.setAttribute('aria-hidden', 'false');
        document.body.classList.add('is-locked');
        requestAnimationFrame(() => (this.el.querySelector('[data-autofocus]') || this.el.querySelector('.drawer-close'))?.focus());
    },
    update(html) {
        const body = this.el.querySelector('.drawer-body');
        const scroll = body ? body.scrollTop : 0;
        this.el.innerHTML = html;
        hydrateIcons(this.el);
        const nb = this.el.querySelector('.drawer-body');
        if (nb) nb.scrollTop = scroll;
    },
    close() {
        if (!this.isOpen) return;
        this.el.classList.remove('is-open');
        this.overlay.classList.remove('is-open');
        this.el.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-locked');
        if (this.onClose) this.onClose();
        if (this.lastFocus && document.contains(this.lastFocus)) this.lastFocus.focus();
    }
};

/* ---------- Modal ---------- */
const Modal = {
    lastFocus: null,
    open(id) {
        const m = document.getElementById(id);
        this.lastFocus = document.activeElement;
        m.classList.add('is-open');
        m.setAttribute('aria-hidden', 'false');
        document.body.classList.add('is-locked');
        if (!m.dataset.bound) {
            m.dataset.bound = '1';
            m.addEventListener('keydown', e => {
                if (e.key === 'Escape') this.close(id);
                trapFocus(m.querySelector('.modal-dialog'), e);
            });
            m.addEventListener('click', e => { if (e.target.closest('[data-modal-close]')) this.close(id); });
        }
        requestAnimationFrame(() => m.querySelector('[data-autofocus]')?.focus());
    },
    close(id) {
        const m = document.getElementById(id);
        if (!m.classList.contains('is-open')) return;
        if (m.dataset.busy === '1') return;
        m.classList.remove('is-open');
        m.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-locked');
        if (this.lastFocus && document.contains(this.lastFocus)) this.lastFocus.focus();
    }
};

/* ---------- App shell: sidebar colapsable y perfil ---------- */
function initShell(user) {
    const shell = document.querySelector('.app-shell');
    if (!shell) return;
    const KEY = 'helpdesk_sidebar_collapsed';
    if (localStorage.getItem(KEY) === '1') shell.classList.add('is-collapsed');

    const collapseBtn = document.getElementById('sidebar-collapse');
    const menuBtn = document.getElementById('menu-toggle');
    const backdrop = document.querySelector('.sidebar-backdrop');
    const syncCollapse = () => {
        const c = shell.classList.contains('is-collapsed');
        collapseBtn?.setAttribute('aria-expanded', String(!c));
        collapseBtn?.setAttribute('aria-label', c ? 'Expandir menú lateral' : 'Contraer menú lateral');
    };
    syncCollapse();
    collapseBtn?.addEventListener('click', () => {
        shell.classList.toggle('is-collapsed');
        localStorage.setItem(KEY, shell.classList.contains('is-collapsed') ? '1' : '0');
        syncCollapse();
    });
    const setOpen = open => {
        shell.classList.toggle('is-open', open);
        menuBtn?.setAttribute('aria-expanded', String(open));
    };
    menuBtn?.addEventListener('click', () => setOpen(!shell.classList.contains('is-open')));
    backdrop?.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && shell.classList.contains('is-open')) setOpen(false); });
    document.querySelectorAll('.sidebar .nav-item').forEach(a => a.addEventListener('click', () => setOpen(false)));

    // Tooltips cuando el sidebar está contraído
    document.querySelectorAll('.sidebar .nav-item').forEach(a => {
        const label = a.querySelector('.nav-label');
        if (label && !a.title) a.title = label.textContent.trim();
    });

    if (user) {
        const nameEl = document.getElementById('profile-name');
        const roleEl = document.getElementById('profile-role');
        const avEl = document.getElementById('profile-avatar');
        if (nameEl) nameEl.textContent = user.nombre;
        if (roleEl) roleEl.textContent = user.rol;
        if (avEl) { avEl.textContent = initials(user.nombre); avEl.title = user.nombre; }
    }
}

/* ---------- Helpers de tabla ---------- */
function paginar(lista, page, size) {
    const total = lista.length;
    const pages = Math.max(1, Math.ceil(total / size));
    const p = Math.min(Math.max(1, page), pages);
    return { items: lista.slice((p - 1) * size, p * size), page: p, pages, total, from: total ? (p - 1) * size + 1 : 0, to: Math.min(p * size, total) };
}

function paginationHTML(info, size) {
    const { page, pages, total, from, to } = info;
    const nums = [];
    for (let i = 1; i <= pages; i++) {
        if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
        else if (nums[nums.length - 1] !== '…') nums.push('…');
    }
    return `<span class="pagination-info">Mostrando <strong>${from}–${to}</strong> de <strong>${total}</strong></span>
        <div class="pagination-ctrl" role="navigation" aria-label="Paginación">
            <button type="button" class="page-btn" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''} aria-label="Página anterior">${icon('chevron-left', 'ico-sm')}</button>
            ${nums.map(n => n === '…' ? `<span class="page-btn" aria-hidden="true">…</span>` :
                `<button type="button" class="page-btn" data-page="${n}" ${n === page ? 'aria-current="page"' : ''} aria-label="Página ${n}">${n}</button>`).join('')}
            <button type="button" class="page-btn" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''} aria-label="Página siguiente">${icon('chevron-right', 'ico-sm')}</button>
        </div>
        <label class="page-size">Filas
            <select class="select" data-page-size>
                ${[10, 25, 50].map(n => `<option value="${n}" ${n === size ? 'selected' : ''}>${n}</option>`).join('')}
            </select>
        </label>`;
}

/** Sincroniza aria-sort de los encabezados ordenables. */
function syncSortHeaders(table, key, dir) {
    table.querySelectorAll('th[data-sort]').forEach(th => {
        const active = th.dataset.sort === key;
        th.setAttribute('aria-sort', active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none');
        const btn = th.querySelector('.th-sort');
        const ico = active ? (dir === 'asc' ? 'chevron-up' : 'chevron-down') : 'arrow-up-down';
        btn.querySelector('.ico')?.remove();
        btn.insertAdjacentHTML('beforeend', icon(ico));
    });
}

function compare(a, b) {
    if (a == null && b == null) return 0;
    if (a == null) return -1;
    if (b == null) return 1;
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    return String(a).localeCompare(String(b), 'es', { numeric: true, sensitivity: 'base' });
}

function debounce(fn, ms = 200) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

/** Lee JSON de forma segura (el servidor puede responder sin cuerpo). */
async function readJSON(res) {
    try { return await res.json(); } catch { return {}; }
}
