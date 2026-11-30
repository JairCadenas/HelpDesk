// const user = protegerRuta('soporte');

/* ---------- Estado de la vista (persistente en la sesión) ---------- */
const VIEW_KEY = 'helpdesk_soporte_view';
const vista = Object.assign(
    { view: 'all', q: '', estado: '', categoria: '', prioridad: '', sort: 'fecha', dir: 'desc', page: 1, size: 10 },
    JSON.parse(sessionStorage.getItem(VIEW_KEY) || '{}')
);
const guardarVista = () => sessionStorage.setItem(VIEW_KEY, JSON.stringify(vista));

const VISTAS = {
    all: { titulo: 'Todas las incidencias', test: () => true },
    mine: { titulo: 'Mis incidencias', test: i => esMia(i) },
    unassigned: { titulo: 'Incidencias sin responsable', test: i => !tieneResponsable(i) },
    noprio: { titulo: 'Incidencias sin prioridad', test: i => !normPrioridad(i.prioridad) }
};

let incidencias = [];
let cargado = false;
let seleccionId = null;

const $ = (id) => document.getElementById(id);
const tbody = $('bandeja-tickets');
const COLS = 9;

if (user) {
    initShell(user);
    Drawer.init();
    Drawer.onClose = () => { seleccionId = null; marcarSeleccion(); };
    vincularControles();
    cargarBandeja();
}

function tieneResponsable(i) {
    return i.responsable_id != null || !!i.responsable_nombre;
}
function esMia(i) {
    if (i.responsable_id != null) return String(i.responsable_id) === String(user.id);
    return !!i.responsable_nombre && i.responsable_nombre === user.nombre;
}

/* ======================================================================
   Carga de datos
   ====================================================================== */
async function cargarBandeja({ silencioso = false, conservarFormulario = true } = {}) {
    // Una sola petición sin filtros: los indicadores globales se calculan
    // sobre el total y los filtros se aplican en cliente.
    const params = new URLSearchParams({ rol: 'soporte', userId: user.id, estado: '', categoria: '', prioridad: '' });
    const refreshBtn = $('btn-refresh');
    if (!cargado && !silencioso) tbody.innerHTML = skeletonRows(COLS);
    refreshBtn.disabled = true;

    try {
        const scrollY = window.scrollY;
        const wrap = document.querySelector('.table-wrap');
        const scrollX = wrap ? wrap.scrollLeft : 0;
        const res = await fetch(`/api/incidencias?${params.toString()}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        incidencias = Array.isArray(data) ? data : [];
        cargado = true;
        renderKPIs();
        render();
        if (silencioso) {
            window.scrollTo(0, scrollY);
            if (wrap) wrap.scrollLeft = scrollX;
        }
        if (seleccionId != null) {
            const inc = incidencias.find(i => i.id === seleccionId);
            if (!inc) Drawer.close();
            else {
                const borrador = conservarFormulario ? leerFormulario() : null;
                Drawer.update(detalleHTML(inc));
                if (borrador) restaurarFormulario(borrador);
            }
        }
        return true;
    } catch (err) {
        if (cargado) {
            toast('No se pudo actualizar la bandeja. Se muestran los últimos datos cargados.', { type: 'error', title: 'Error de conexión' });
        } else {
            $('paginacion').hidden = true;
            $('toolbar-meta').hidden = true;
            tbody.innerHTML = `<tr><td colspan="${COLS}">${stateHTML({
                type: 'error', title: 'No se pudo cargar la bandeja',
                text: 'Verifica tu conexión con el servidor e inténtalo de nuevo.',
                action: { id: 'retry', label: 'Reintentar', icon: 'refresh-cw' }
            })}</td></tr>`;
            document.querySelectorAll('[data-kpi], [data-count]').forEach(el => (el.textContent = '–'));
        }
        return false;
    } finally {
        refreshBtn.disabled = false;
    }
}

/* ======================================================================
   Render
   ====================================================================== */
function renderKPIs() {
    const c = {};
    ESTADOS.forEach(e => (c[e] = incidencias.filter(i => i.estado === e).length));
    c.noprio = incidencias.filter(VISTAS.noprio.test).length;
    document.querySelectorAll('[data-kpi]').forEach(el => (el.textContent = c[el.dataset.kpi] ?? 0));
    Object.entries(VISTAS).forEach(([k, v]) => {
        const n = incidencias.filter(v.test).length;
        document.querySelectorAll(`[data-count="${k}"]`).forEach(el => (el.textContent = n));
    });
}

const normaliza = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function filtrar() {
    const q = normaliza(vista.q.trim());
    const enVista = (VISTAS[vista.view] || VISTAS.all).test;
    return incidencias.filter(i =>
        enVista(i) &&
        (!vista.estado || i.estado === vista.estado) &&
        (!vista.categoria || i.categoria === vista.categoria) &&
        (!vista.prioridad || (vista.prioridad === PRIO_NONE ? !normPrioridad(i.prioridad) : i.prioridad === vista.prioridad)) &&
        (!q || [i.folio, i.asunto, i.solicitante_nombre].some(v => normaliza(v).includes(q)))
    );
}

function ordenar(lista) {
    const key = {
        folio: i => i.folio,
        asunto: i => i.asunto,
        categoria: i => i.categoria,
        prioridad: i => prioRank(i.prioridad),
        estado: i => ESTADOS.indexOf(i.estado),
        responsable: i => i.responsable_nombre || null,
        fecha: i => new Date(i.fecha_creacion).getTime() || 0
    }[vista.sort] || (i => i.id);
    const dir = vista.dir === 'asc' ? 1 : -1;
    return [...lista].sort((a, b) => compare(key(a), key(b)) * dir);
}

function render() {
    sincronizarControles();
    const filtradas = ordenar(filtrar());
    const info = paginar(filtradas, vista.page, vista.size);
    vista.page = info.page;
    guardarVista();
    renderMeta(filtradas.length);

    if (filtradas.length === 0) {
        const hayFiltros = vista.q.trim() || vista.estado || vista.categoria || vista.prioridad;
        tbody.innerHTML = `<tr><td colspan="${COLS}">${
            incidencias.length === 0
                ? stateHTML({ title: 'No hay incidencias registradas', text: 'Las incidencias reportadas por la comunidad aparecerán aquí.' })
                : hayFiltros
                    ? stateHTML({ type: 'search', title: 'Sin resultados', text: 'Ninguna incidencia coincide con la búsqueda o los filtros aplicados.', action: { id: 'clear', label: 'Limpiar filtros', icon: 'x' } })
                    : stateHTML({ title: 'Todo al día', text: 'No hay incidencias en esta vista.', action: { id: 'all', label: 'Ver todas las incidencias', icon: 'inbox' } })
        }</td></tr>`;
        $('paginacion').hidden = true;
        return;
    }

    tbody.innerHTML = info.items.map(filaHTML).join('');
    marcarSeleccion();
    const pag = $('paginacion');
    pag.hidden = filtradas.length <= 10 && vista.size === 10;
    pag.innerHTML = paginationHTML(info, vista.size);
}

function personaHTML(nombre, vacio = 'Sin asignar') {
    return nombre
        ? `<span class="cell-person"><span class="avatar avatar-sm" aria-hidden="true">${esc(initials(nombre))}</span>${esc(nombre)}</span>`
        : `<span class="cell-empty">${vacio}</span>`;
}

function filaHTML(inc) {
    return `<tr tabindex="0" data-id="${esc(inc.id)}" aria-label="Gestionar folio ${esc(inc.folio)}">
        <td data-col="folio" class="cell-folio">${esc(inc.folio)}</td>
        <td data-col="asunto" class="cell-subject"><span>${esc(inc.asunto)}</span><span class="cell-sub">${esc(inc.solicitante_nombre || '')}</span></td>
        <td class="m-hide">${esc(inc.categoria)}</td>
        <td class="m-hide">${prioTag(inc.prioridad)}</td>
        <td data-col="estado">${statusBadge(inc.estado)}</td>
        <td class="m-hide">${personaHTML(inc.responsable_nombre)}</td>
        <td class="m-hide cell-date">${fmtDate(inc.fecha_creacion)}</td>
        <td class="cell-meta">${prioTag(inc.prioridad)}<span>${esc(inc.categoria)}</span><span class="cell-date">· ${fmtDate(inc.fecha_creacion)}</span></td>
        <td class="cell-arrow">${icon('chevron-right', 'ico-sm')}</td>
    </tr>`;
}

function renderMeta(totalFiltrado) {
    const meta = $('toolbar-meta');
    const chips = [];
    if (vista.q.trim()) chips.push({ k: 'q', label: `“${vista.q.trim()}”` });
    if (vista.estado) chips.push({ k: 'estado', label: vista.estado });
    if (vista.categoria) chips.push({ k: 'categoria', label: $('filtro-categoria').selectedOptions[0]?.textContent || vista.categoria });
    if (vista.prioridad) chips.push({ k: 'prioridad', label: `Prioridad: ${vista.prioridad === PRIO_NONE ? PRIO_LABEL_NONE : vista.prioridad}` });
    if (!chips.length) { meta.hidden = true; return; }
    meta.hidden = false;
    meta.innerHTML = `<div class="filter-chips">${chips.map(c =>
        `<span class="filter-chip">${esc(c.label)}<button type="button" data-clear="${c.k}" aria-label="Quitar filtro ${esc(c.label)}">${icon('x', 'ico-sm')}</button></span>`
    ).join('')}</div>
    <span>${totalFiltrado} resultado${totalFiltrado === 1 ? '' : 's'} · <button type="button" class="link-btn" data-clear="all">Limpiar filtros</button></span>`;
}

function sincronizarControles() {
    if ($('busqueda').value !== vista.q) $('busqueda').value = vista.q;
    $('filtro-estado').value = vista.estado;
    $('filtro-categoria').value = vista.categoria;
    $('filtro-prioridad').value = vista.prioridad;
    $('view-title').textContent = (VISTAS[vista.view] || VISTAS.all).titulo;
    document.querySelectorAll('[data-view]').forEach(b => {
        const on = b.dataset.view === vista.view;
        b.classList.toggle('is-active', on);
        on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    });
    document.querySelectorAll('.kpi[data-kpi-filter]').forEach(b => {
        const on = vista[b.dataset.kpiFilter] === b.dataset.value;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
    });
    syncSortHeaders($('tabla'), vista.sort, vista.dir);
}

function marcarSeleccion() {
    tbody.querySelectorAll('tr[data-id]').forEach(tr => tr.classList.toggle('is-selected', String(seleccionId) === tr.dataset.id));
}

/* ======================================================================
   Drawer de gestión
   ====================================================================== */
function detalleHTML(inc) {
    const { ubicacion, descripcion } = separarDescripcion(inc.descripcion);
    const prioActual = normPrioridad(inc.prioridad);
    const mia = esMia(inc);

    return `
    <div class="drawer-head">
        <div class="drawer-head-main">
            <span class="drawer-folio">${esc(inc.folio)}</span>
            <h2 id="drawer-title">${esc(inc.asunto)}</h2>
            <div class="drawer-badges">${statusBadge(inc.estado)}${prioTag(inc.prioridad)}</div>
        </div>
        <button type="button" class="btn btn-ghost btn-icon btn-sm drawer-close" data-drawer-close aria-label="Cerrar detalle">${icon('x')}</button>
    </div>
    <div class="drawer-body">
        <section class="d-section">
            <h3>${icon('info')}Información</h3>
            <dl class="meta-grid">
                <div><dt>Solicitante</dt><dd>${personaHTML(inc.solicitante_nombre, '—')}</dd></div>
                <div><dt>Categoría</dt><dd>${esc(inc.categoria)}</dd></div>
                <div><dt>Fecha de reporte</dt><dd>${fmtDateTime(inc.fecha_creacion)}</dd></div>
                <div><dt>Responsable</dt><dd>${personaHTML(inc.responsable_nombre, 'Sin responsable')}</dd></div>
            </dl>
        </section>

        <section class="d-section">
            <h3>${icon('file-text')}Detalle del problema</h3>
            ${ubicacion ? `<div class="info-block">
                <span class="info-block-label">${icon('map-pin')}Ubicación</span>
                <p>${esc(ubicacion)}</p>
            </div>` : ''}
            <div class="info-block">
                <span class="info-block-label">${icon('message-square')}Descripción</span>
                <p>${esc(descripcion) || '<span class="cell-empty">Sin descripción</span>'}</p>
            </div>
        </section>

        <section class="d-section">
            <h3>${icon('paperclip')}Evidencias</h3>
            ${evidenciasHTML(inc.evidencias)}
        </section>

        <section class="d-section" aria-labelledby="gestion-title">
            <h3 id="gestion-title">${icon('activity')}Gestión</h3>
            <div class="manage">
                <div class="assign-row">
                    <div>
                        <small>Responsable</small>
                        ${personaHTML(inc.responsable_nombre, 'Sin responsable')}
                    </div>
                    ${mia
                        ? `<span class="badge status-resuelto">Asignada a ti</span>`
                        : `<button type="button" class="btn btn-secondary btn-sm" id="btn-asignarme">${icon('user-plus', 'ico-sm')}<span>Asignarme</span></button>`}
                </div>

                <form id="form-gestion" novalidate>
                    <div class="form-row form-row-2">
                        <div class="field">
                            <label for="g-estado">Estado</label>
                            <select id="g-estado" class="select">
                                ${ESTADOS.map(e => `<option value="${e}" ${inc.estado === e ? 'selected' : ''}>${e}</option>`).join('')}
                            </select>
                        </div>
                        <div class="field">
                            <label for="g-prioridad">Prioridad</label>
                            <select id="g-prioridad" class="select">
                                ${prioActual ? '' : `<option value="" selected>${PRIO_LABEL_NONE}</option>`}
                                ${PRIORIDADES.map(p => `<option value="${p}" ${prioActual === p ? 'selected' : ''}>${p}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    <div class="field" style="margin-top: var(--sp-4);">
                        <label for="g-comentario">Comentario de seguimiento</label>
                        <textarea id="g-comentario" class="textarea" rows="3" placeholder="Describe el diagnóstico, las acciones realizadas o el siguiente paso…" aria-describedby="g-comentario-error g-hint"></textarea>
                        <span class="field-error" id="g-comentario-error" hidden></span>
                        ${mia ? '' : `<span class="hint" id="g-hint">Al guardar, el movimiento se registra a tu nombre en la bitácora${tieneResponsable(inc) ? '' : ' y quedarás como responsable'}.</span>`}
                    </div>
                    <div style="display:flex; justify-content:flex-end; margin-top: var(--sp-4);">
                        <button type="submit" class="btn" id="btn-guardar">${icon('save', 'ico-sm')}<span>Guardar cambios</span></button>
                    </div>
                </form>
            </div>
        </section>

        <section class="d-section">
            <h3>${icon('history')}Bitácora de movimientos</h3>
            ${timelineHTML(inc.seguimientos)}
        </section>
    </div>`;
}

function abrirDetalle(id) {
    const inc = incidencias.find(i => String(i.id) === String(id));
    if (!inc) return;
    seleccionId = inc.id;
    marcarSeleccion();
    Drawer.open(detalleHTML(inc));
}

function leerFormulario() {
    if (!$('form-gestion')) return null;
    return { estado: $('g-estado').value, prioridad: $('g-prioridad').value, comentario: $('g-comentario').value };
}
function restaurarFormulario(b) {
    if (!$('form-gestion') || !b) return;
    $('g-estado').value = b.estado;
    if ([...$('g-prioridad').options].some(o => o.value === b.prioridad)) $('g-prioridad').value = b.prioridad;
    $('g-comentario').value = b.comentario;
}

async function enviarSeguimiento(id, body) {
    const res = await fetch(`/api/incidencias/${encodeURIComponent(id)}/seguimiento`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });
    const data = await readJSON(res);
    if (!res.ok) throw new Error(data.error || 'No fue posible guardar los cambios.');
    return data;
}

/** Acción independiente: asignarse la incidencia sin cambiar estado ni prioridad. */
async function asignarme(inc, btn) {
    setLoading(btn, true);
    try {
        await enviarSeguimiento(inc.id, {
            responsable_id: user.id,
            estado: inc.estado,
            comentario: `${user.nombre} se asignó la incidencia.`
        });
        toast(`Ahora eres responsable del folio ${inc.folio}.`, { type: 'success', title: 'Incidencia asignada' });
        await cargarBandeja({ silencioso: true });
    } catch (err) {
        toast(mensajeError(err), { type: 'error', title: 'No se pudo asignar' });
        setLoading(btn, false);
    }
}

/** Acción independiente: guardar estado, prioridad y comentario de seguimiento. */
async function guardarCambios(inc, btn) {
    const estado = $('g-estado').value;
    const prioridad = $('g-prioridad').value;
    const comentarioManual = $('g-comentario').value.trim();
    const errEl = $('g-comentario-error');

    const prioActual = normPrioridad(inc.prioridad);
    const cambioPrioridad = PRIORIDADES.includes(prioridad) && prioridad !== prioActual;
    const cambioEstado = estado !== inc.estado;

    if (!comentarioManual && (!cambioPrioridad || cambioEstado)) {
        errEl.innerHTML = `${icon('alert-circle', 'ico-sm')}Escribe un comentario de seguimiento.`;
        errEl.hidden = false;
        $('g-comentario').setAttribute('aria-invalid', 'true');
        $('g-comentario').focus();
        return;
    }

    const prefijoPrio = cambioPrioridad
        ? `[Prioridad: ${prioActual || PRIO_LABEL_NONE} → ${prioridad}] `
        : '';
    const comentario = prefijoPrio + (comentarioManual || `Prioridad asignada por ${user.nombre}.`);

    // Contrato existente + "prioridad" sólo cuando soporte la asigna o la cambia.
    const body = { responsable_id: user.id, estado, comentario };
    if (cambioPrioridad) {
        body.prioridad = prioridad;
        body.prioridad_anterior = prioActual;
    }

    setLoading(btn, true);
    try {
        await enviarSeguimiento(inc.id, body);
        const cambios = [];
        if (cambioEstado) cambios.push(`estado: ${estado}`);
        if (cambioPrioridad) cambios.push(`prioridad: ${prioridad}`);
        toast(cambios.length ? `Se actualizó ${cambios.join(' y ')}.` : 'Se registró el comentario de seguimiento.', { type: 'success', title: `Folio ${inc.folio} actualizado` });
        await cargarBandeja({ silencioso: true, conservarFormulario: false });
    } catch (err) {
        toast(mensajeError(err), { type: 'error', title: 'No se pudieron guardar los cambios' });
        setLoading(btn, false);
    }
}

function mensajeError(err) {
    return err.message === 'Failed to fetch' ? 'No fue posible conectar con el servidor.' : err.message;
}

/* ======================================================================
   Controles
   ====================================================================== */
function aplicar(cambios) {
    Object.assign(vista, cambios);
    render();
}
function limpiarFiltro(k) {
    if (k === 'all') aplicar({ q: '', estado: '', categoria: '', prioridad: '', page: 1 });
    else aplicar({ [k]: '', page: 1 });
}

function vincularControles() {
    $('busqueda').addEventListener('input', debounce(e => aplicar({ q: e.target.value, page: 1 }), 180));
    $('filtro-estado').addEventListener('change', e => aplicar({ estado: e.target.value, page: 1 }));
    $('filtro-categoria').addEventListener('change', e => aplicar({ categoria: e.target.value, page: 1 }));
    $('filtro-prioridad').addEventListener('change', e => aplicar({ prioridad: e.target.value, page: 1 }));

    document.querySelectorAll('[data-view]').forEach(b =>
        b.addEventListener('click', () => aplicar({ view: b.dataset.view, page: 1 })));

    document.querySelectorAll('.kpi[data-kpi-filter]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.kpiFilter;
        aplicar({ [k]: vista[k] === b.dataset.value ? '' : b.dataset.value, page: 1 });
    }));

    $('tabla').querySelector('thead').addEventListener('click', e => {
        const th = e.target.closest('th[data-sort]');
        if (!th) return;
        const key = th.dataset.sort;
        const dir = vista.sort === key ? (vista.dir === 'asc' ? 'desc' : 'asc') : (key === 'fecha' || key === 'prioridad' ? 'desc' : 'asc');
        aplicar({ sort: key, dir });
    });

    tbody.addEventListener('click', e => {
        const action = e.target.closest('[data-action]');
        if (action) {
            const a = action.dataset.action;
            if (a === 'retry') cargarBandeja();
            if (a === 'clear') limpiarFiltro('all');
            if (a === 'all') aplicar({ view: 'all', page: 1 });
            return;
        }
        const tr = e.target.closest('tr[data-id]');
        if (tr) abrirDetalle(tr.dataset.id);
    });
    tbody.addEventListener('keydown', e => {
        const tr = e.target.closest('tr[data-id]');
        if (!tr) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirDetalle(tr.dataset.id); }
        if (e.key === 'ArrowDown') { e.preventDefault(); tr.nextElementSibling?.focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); tr.previousElementSibling?.focus(); }
    });

    $('toolbar-meta').addEventListener('click', e => {
        const b = e.target.closest('[data-clear]');
        if (b) limpiarFiltro(b.dataset.clear);
    });

    const pag = $('paginacion');
    pag.addEventListener('click', e => {
        const b = e.target.closest('button[data-page]');
        if (b && !b.disabled) aplicar({ page: Number(b.dataset.page) });
    });
    pag.addEventListener('change', e => {
        if (e.target.matches('[data-page-size]')) aplicar({ size: Number(e.target.value), page: 1 });
    });

    $('btn-refresh').addEventListener('click', () => cargarBandeja({ silencioso: true }));

    // Acciones dentro del drawer (delegación: el contenido se re-renderiza)
    const drawer = $('drawer');
    drawer.addEventListener('click', e => {
        const btn = e.target.closest('#btn-asignarme');
        if (!btn) return;
        const inc = incidencias.find(i => i.id === seleccionId);
        if (inc) asignarme(inc, btn);
    });
    drawer.addEventListener('submit', e => {
        if (e.target.id !== 'form-gestion') return;
        e.preventDefault();
        const inc = incidencias.find(i => i.id === seleccionId);
        if (inc) guardarCambios(inc, $('btn-guardar'));
    });
    drawer.addEventListener('input', e => {
        if (e.target.id === 'g-comentario') {
            e.target.removeAttribute('aria-invalid');
            $('g-comentario-error').hidden = true;
        }
    });
}

/* Compatibilidad con la firma anterior */
function actualizarFolio(id) {
    abrirDetalle(id);
}
