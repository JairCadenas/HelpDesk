// const user = protegerRuta('solicitante');

/* ---------- Estado de la vista (persistente en la sesión) ---------- */
const VIEW_KEY = 'helpdesk_solicitante_view';
const vista = Object.assign(
    { q: '', estado: '', categoria: '', prioridad: '', sort: 'fecha', dir: 'desc', page: 1, size: 10 },
    JSON.parse(sessionStorage.getItem(VIEW_KEY) || '{}')
);
const guardarVista = () => sessionStorage.setItem(VIEW_KEY, JSON.stringify(vista));

let incidencias = [];
let cargado = false;
let seleccionId = null;
let archivoSeleccionado = null;
let previewURL = null;

const $ = (id) => document.getElementById(id);
const tbody = $('mis-tickets');
const COLS = 8;

if (user) {
    initShell(user);
    Drawer.init();
    Drawer.onClose = () => { seleccionId = null; marcarSeleccion(); };
    vincularControles();
    vincularFormulario();
    cargarMisFolios();
}

/* ======================================================================
   Carga de datos
   ====================================================================== */
async function cargarMisFolios({ silencioso = false } = {}) {
    // Se solicitan todos los folios propios; el filtrado se hace en cliente
    // para que los indicadores reflejen siempre el total real.
    const params = new URLSearchParams({ rol: 'solicitante', userId: user.id, estado: '' });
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
            inc ? Drawer.update(detalleHTML(inc)) : Drawer.close();
        }
    } catch (err) {
        if (cargado) {
            toast('No se pudo actualizar la bandeja. Se muestran los últimos datos cargados.', { type: 'error', title: 'Error de conexión' });
        } else {
            $('paginacion').hidden = true;
            $('toolbar-meta').hidden = true;
            tbody.innerHTML = `<tr><td colspan="${COLS}">${stateHTML({
                type: 'error', title: 'No se pudieron cargar tus reportes',
                text: 'Verifica tu conexión e inténtalo de nuevo.',
                action: { id: 'retry', label: 'Reintentar', icon: 'refresh-cw' }
            })}</td></tr>`;
            document.querySelectorAll('[data-kpi]').forEach(el => (el.textContent = '–'));
        }
    } finally {
        refreshBtn.disabled = false;
    }
}

/* ======================================================================
   Render
   ====================================================================== */
function renderKPIs() {
    const counts = { total: incidencias.length };
    ESTADOS.forEach(e => (counts[e] = incidencias.filter(i => i.estado === e).length));
    document.querySelectorAll('[data-kpi]').forEach(el => (el.textContent = counts[el.dataset.kpi] ?? 0));
    document.querySelectorAll('[data-count]').forEach(el => (el.textContent = counts[el.dataset.count] ?? 0));
}

const normaliza = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function filtrar() {
    const q = normaliza(vista.q.trim());
    return incidencias.filter(i =>
        (!vista.estado || i.estado === vista.estado) &&
        (!vista.categoria || i.categoria === vista.categoria) &&
        (!vista.prioridad || (vista.prioridad === PRIO_NONE ? !normPrioridad(i.prioridad) : i.prioridad === vista.prioridad)) &&
        (!q || normaliza(i.folio).includes(q) || normaliza(i.asunto).includes(q))
    );
}

function ordenar(lista) {
    const key = {
        folio: i => i.folio,
        asunto: i => i.asunto,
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

    if (incidencias.length === 0) {
        tbody.innerHTML = `<tr><td colspan="${COLS}">${stateHTML({
            title: 'Aún no tienes reportes',
            text: 'Cuando detectes una falla en aulas o laboratorios, levanta un reporte para darle seguimiento.',
            action: { id: 'new', label: 'Nuevo reporte', icon: 'plus' }
        })}</td></tr>`;
        $('paginacion').hidden = true;
        return;
    }
    if (filtradas.length === 0) {
        tbody.innerHTML = `<tr><td colspan="${COLS}">${stateHTML({
            type: 'search', title: 'Sin resultados',
            text: 'Ningún reporte coincide con la búsqueda o los filtros aplicados.',
            action: { id: 'clear', label: 'Limpiar filtros', icon: 'x' }
        })}</td></tr>`;
        $('paginacion').hidden = true;
        return;
    }

    tbody.innerHTML = info.items.map(filaHTML).join('');
    marcarSeleccion();

    const pag = $('paginacion');
    pag.hidden = filtradas.length <= 10 && vista.size === 10;
    pag.innerHTML = paginationHTML(info, vista.size);
}

function filaHTML(inc) {
    const { ubicacion } = separarDescripcion(inc.descripcion);
    const sub = ubicacion ? `${inc.categoria} · ${ubicacion}` : inc.categoria;
    const responsable = inc.responsable_nombre
        ? `<span class="cell-person"><span class="avatar avatar-sm" aria-hidden="true">${esc(initials(inc.responsable_nombre))}</span>${esc(inc.responsable_nombre)}</span>`
        : `<span class="cell-empty">Pendiente</span>`;
    return `<tr tabindex="0" data-id="${esc(inc.id)}" aria-label="Ver detalle del folio ${esc(inc.folio)}">
        <td data-col="folio" class="cell-folio">${esc(inc.folio)}</td>
        <td data-col="asunto" class="cell-subject"><span>${esc(inc.asunto)}</span><span class="cell-sub">${esc(sub)}</span></td>
        <td class="m-hide">${prioTag(inc.prioridad)}</td>
        <td data-col="estado">${statusBadge(inc.estado)}</td>
        <td class="m-hide">${responsable}</td>
        <td class="m-hide cell-date">${fmtDate(inc.fecha_creacion)}</td>
        <td class="cell-meta">${prioTag(inc.prioridad)}<span class="cell-date">${fmtDate(inc.fecha_creacion)}</span></td>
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
    $('busqueda').value !== vista.q && ($('busqueda').value = vista.q);
    $('filtro-estado').value = vista.estado;
    $('filtro-categoria').value = vista.categoria;
    $('filtro-prioridad').value = vista.prioridad;
    document.querySelectorAll('.nav-item[data-estado]').forEach(b => {
        const on = b.dataset.estado === vista.estado;
        b.classList.toggle('is-active', on);
        on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    });
    document.querySelectorAll('.kpi[data-estado]').forEach(b => {
        const on = vista.estado !== '' && b.dataset.estado === vista.estado;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
    });
    syncSortHeaders($('tabla'), vista.sort, vista.dir);
}

function marcarSeleccion() {
    tbody.querySelectorAll('tr[data-id]').forEach(tr => tr.classList.toggle('is-selected', String(seleccionId) === tr.dataset.id));
}

/* ======================================================================
   Drawer de detalle (sólo lectura para el solicitante)
   ====================================================================== */
function detalleHTML(inc) {
    const { ubicacion, descripcion } = separarDescripcion(inc.descripcion);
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
                <div><dt>Categoría</dt><dd>${esc(inc.categoria)}</dd></div>
                <div><dt>Fecha de reporte</dt><dd>${fmtDateTime(inc.fecha_creacion)}</dd></div>
                <div><dt>Técnico asignado</dt><dd>${inc.responsable_nombre ? esc(inc.responsable_nombre) : '<span class="cell-empty">Pendiente de asignación</span>'}</dd></div>
                <div><dt>Prioridad</dt><dd>${prioTag(inc.prioridad)}</dd></div>
            </dl>
            <p class="readonly-note">${icon('lock')}La prioridad la asigna el equipo de soporte.</p>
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

        <section class="d-section">
            <h3>${icon('history')}Historial de atención</h3>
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

/* ======================================================================
   Controles de la bandeja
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

    document.querySelectorAll('[data-estado]').forEach(b => b.addEventListener('click', () => {
        const est = b.dataset.estado;
        const toggle = b.classList.contains('kpi') && vista.estado === est;
        aplicar({ estado: toggle ? '' : est, page: 1 });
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
            if (a === 'retry') cargarMisFolios();
            if (a === 'clear') limpiarFiltro('all');
            if (a === 'new') abrirNuevo();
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

    $('btn-refresh').addEventListener('click', () => cargarMisFolios({ silencioso: true }));
    document.querySelectorAll('[data-open-new]').forEach(b => b.addEventListener('click', abrirNuevo));
}

/* ======================================================================
   Nuevo reporte (modal) — sin prioridad: la asigna soporte
   ====================================================================== */
const EXT_PERMITIDAS = /\.(pdf|doc|docx|png|jpe?g|gif|webp|bmp|svg|heic|heif|avif|tiff?)$/i;

function archivoValido(f) {
    return (f.type && f.type.startsWith('image/')) || EXT_PERMITIDAS.test(f.name);
}

function abrirNuevo() {
    Modal.open('modal-nuevo');
}

function mostrarErrorCampo(id, msg) {
    const input = $(id);
    const err = $(`${id}-error`);
    if (msg) {
        input?.setAttribute('aria-invalid', 'true');
        err.innerHTML = `${icon('alert-circle', 'ico-sm')}${esc(msg)}`;
        err.hidden = false;
    } else {
        input?.removeAttribute('aria-invalid');
        err.hidden = true;
    }
}

function seleccionarArchivo(file) {
    mostrarErrorCampo('evidencia', '');
    if (!file) return quitarArchivo();
    if (!archivoValido(file)) {
        quitarArchivo();
        mostrarErrorCampo('evidencia', 'Formato no permitido. Usa una imagen, PDF, DOC o DOCX.');
        return;
    }
    archivoSeleccionado = file;
    if (previewURL) URL.revokeObjectURL(previewURL);
    const esImagen = file.type.startsWith('image/');
    previewURL = esImagen ? URL.createObjectURL(file) : null;

    const prev = $('file-preview');
    prev.innerHTML = `
        <span class="attachment-thumb">${esImagen ? `<img src="${previewURL}" alt="Vista previa de ${esc(file.name)}">` : icon('file-text', 'ico-lg')}</span>
        <div class="file-preview-info"><strong>${esc(file.name)}</strong><span>${fmtSize(file.size)}</span></div>
        <button type="button" class="btn btn-ghost btn-icon btn-sm" id="btn-quitar-archivo" aria-label="Quitar archivo ${esc(file.name)}">${icon('trash')}</button>`;
    prev.hidden = false;
    $('dropzone').hidden = true;
    $('btn-quitar-archivo').addEventListener('click', () => { quitarArchivo(); $('evidencia').focus(); });
}

function quitarArchivo() {
    archivoSeleccionado = null;
    $('evidencia').value = '';
    if (previewURL) { URL.revokeObjectURL(previewURL); previewURL = null; }
    $('file-preview').hidden = true;
    $('file-preview').innerHTML = '';
    $('dropzone').hidden = false;
}

function resetFormulario() {
    $('ticket-form').reset();
    quitarArchivo();
    ['asunto', 'ubicacion', 'descripcion', 'evidencia'].forEach(id => mostrarErrorCampo(id, ''));
    $('form-error').hidden = true;
}

function vincularFormulario() {
    const form = $('ticket-form');
    const dz = $('dropzone');
    const input = $('evidencia');

    input.addEventListener('change', () => seleccionarArchivo(input.files[0]));
    ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('is-drag'); }));
    ['dragleave', 'dragend'].forEach(ev => dz.addEventListener(ev, () => dz.classList.remove('is-drag')));
    dz.addEventListener('drop', e => {
        e.preventDefault();
        dz.classList.remove('is-drag');
        const file = e.dataTransfer?.files?.[0];
        if (file) seleccionarArchivo(file);
    });

    ['asunto', 'ubicacion', 'descripcion'].forEach(id => $(id).addEventListener('input', () => mostrarErrorCampo(id, '')));

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        $('form-error').hidden = true;

        const asunto = $('asunto').value.trim();
        const ubicacion = $('ubicacion').value.trim();
        const descripcion = $('descripcion').value.trim();
        const errores = [];
        if (!asunto) errores.push(['asunto', 'Escribe un asunto breve.']);
        if (!ubicacion) errores.push(['ubicacion', 'Indica el edificio y aula o espacio.']);
        if (!descripcion) errores.push(['descripcion', 'Describe el problema.']);
        errores.forEach(([id, msg]) => mostrarErrorCampo(id, msg));
        if (errores.length) { $(errores[0][0]).focus(); return; }

        // Contrato existente de POST /api/incidencias, sin el campo "prioridad".
        const formData = new FormData();
        formData.append('solicitante_id', user.id);
        formData.append('asunto', asunto);
        formData.append('categoria', $('categoria').value);
        formData.append('descripcion', componerDescripcion(ubicacion, descripcion));
        if (archivoSeleccionado) formData.append('evidencia', archivoSeleccionado);

        const btn = $('btn-crear');
        const modal = $('modal-nuevo');
        setLoading(btn, true);
        modal.dataset.busy = '1';
        try {
            const res = await fetch('/api/incidencias', { method: 'POST', body: formData });
            const data = await readJSON(res);
            if (!res.ok) throw new Error(data.error || 'No fue posible registrar el reporte.');

            modal.dataset.busy = '0';
            Modal.close('modal-nuevo');
            resetFormulario();
            toast(`Tu folio de seguimiento es ${data.folio}.`, { type: 'success', title: 'Reporte registrado', timeout: 8000 });
            await cargarMisFolios({ silencioso: true });
            const nueva = incidencias.find(i => i.folio === data.folio);
            if (nueva) {
                const tr = tbody.querySelector(`tr[data-id="${CSS.escape(String(nueva.id))}"]`);
                tr?.classList.add('is-selected');
                setTimeout(() => marcarSeleccion(), 2500);
            }
        } catch (err) {
            $('form-error-text').textContent = err.message === 'Failed to fetch'
                ? 'No fue posible conectar con el servidor. Inténtalo de nuevo.'
                : err.message;
            $('form-error').hidden = false;
        } finally {
            modal.dataset.busy = '0';
            setLoading(btn, false);
        }
    });
}

