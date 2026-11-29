function obtenerUsuario() {
    try {
        return JSON.parse(localStorage.getItem('helpdesk_user'));
    } catch {
        return null;
    }
}

function rutaPorRol(rol) {
    return rol === 'soporte' ? 'soporte.html' : 'solicitante.html';
}

function protegerRuta(rolRequerido) {
    const user = obtenerUsuario();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    if (user.rol !== rolRequerido) {
        window.location.href = rutaPorRol(user.rol);
        return null;
    }
    const infoEl = document.getElementById('user-info');
    if (infoEl) infoEl.textContent = `${user.nombre} (${user.rol})`;
    return user;
}

function cerrarSesion() {
    localStorage.removeItem('helpdesk_user');
    window.location.href = 'index.html';
}

// Lógica exclusiva de login.html
const loginForm = document.getElementById('login-form');
if (loginForm) {
    const yaLogueado = obtenerUsuario();
    if (yaLogueado) {
        window.location.href = rutaPorRol(yaLogueado.rol);
    }

    const usuarioEl = document.getElementById('usuario');
    const passwordEl = document.getElementById('password');
    const errorEl = document.getElementById('login-error');
    const errorText = document.getElementById('login-error-text');
    const submitBtn = document.getElementById('login-submit');

    const mostrarError = (msg) => {
        errorText.textContent = msg;
        errorEl.hidden = false;
        usuarioEl.setAttribute('aria-invalid', 'true');
        passwordEl.setAttribute('aria-invalid', 'true');
    };
    const limpiarError = () => {
        errorEl.hidden = true;
        usuarioEl.removeAttribute('aria-invalid');
        passwordEl.removeAttribute('aria-invalid');
    };
    [usuarioEl, passwordEl].forEach(el => el.addEventListener('input', limpiarError));

    // Mostrar / ocultar contraseña
    const toggle = document.getElementById('toggle-password');
    toggle?.addEventListener('click', () => {
        const visible = passwordEl.type === 'text';
        passwordEl.type = visible ? 'password' : 'text';
        toggle.setAttribute('aria-pressed', String(!visible));
        toggle.setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña');
        toggle.innerHTML = icon(visible ? 'eye' : 'eye-off');
    });

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        limpiarError();
        const usuario = usuarioEl.value.trim();
        const password = passwordEl.value;

        if (!usuario || !password) {
            mostrarError('Ingresa tu usuario y contraseña.');
            (usuario ? passwordEl : usuarioEl).focus();
            return;
        }

        setLoading(submitBtn, true);
        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usuario, password })
            });

            if (!res.ok) {
                mostrarError('Usuario o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.');
                passwordEl.select();
                setLoading(submitBtn, false);
                return;
            }

            const user = await res.json();
            localStorage.setItem('helpdesk_user', JSON.stringify(user));
            window.location.href = rutaPorRol(user.rol);
        } catch {
            mostrarError('No fue posible conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.');
            setLoading(submitBtn, false);
        }
    });

    // Cuentas de prueba: sólo en entorno de demostración (local o ?demo=1; ocultable con ?demo=0)
    const demoBox = document.getElementById('demo-box');
    const qs = new URLSearchParams(location.search);
    const host = location.hostname;
    const esLocal = ['localhost', '127.0.0.1', '::1', '[::1]', '0.0.0.0', ''].includes(host)
        || /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)
        || host.endsWith('.local');
    const esDemo = qs.get('demo') !== '0' && (esLocal || qs.has('demo'));
    if (demoBox && esDemo) {
        demoBox.hidden = false;
        demoBox.querySelectorAll('.chip').forEach(chip => {
            chip.addEventListener('click', () => {
                usuarioEl.value = chip.dataset.u;
                passwordEl.value = chip.dataset.p;
                limpiarError();
                submitBtn.focus();
            });
        });
    }
}
