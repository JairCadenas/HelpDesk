# HelpDesk

Sistema web de mesa de ayuda para registrar, consultar y dar seguimiento a incidencias técnicas o de mantenimiento.

Permite que los solicitantes creen reportes con prioridad y evidencia adjunta, mientras que el personal de soporte asigna responsables, cambia estados y conserva el historial de seguimiento.

## Tabla de contenido

- [Características](#características)
- [Arquitectura](#arquitectura)
- [Tecnologías](#tecnologías)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Modelo de datos](#modelo-de-datos)
- [Requisitos](#requisitos)
- [Instalación local](#instalación-local)
- [Usuarios de prueba](#usuarios-de-prueba)
- [Uso](#uso)
- [API REST](#api-rest)
- [Almacenamiento de evidencias](#almacenamiento-de-evidencias)
- [Despliegue con AWS y Terraform](#despliegue-con-aws-y-terraform)
- [Seguridad](#seguridad)
- [Autoría](#autoría)

## Características

- Inicio de sesión por rol: `solicitante` o `soporte`.
- Registro de incidencias con folio único.
- Clasificación por categoría, prioridad y estado.
- Estados disponibles: `Abierto`, `En atención` y `Resuelto`.
- Adjuntar una evidencia a cada incidencia.
- Historial de movimientos y comentarios por incidencia.
- Asignación de responsables por el personal de soporte.
- Filtros por estado, categoría y prioridad.
- Consulta restringida para que cada solicitante vea únicamente sus incidencias.
- Inicialización automática del esquema y datos de demostración.

## Arquitectura

```text
Navegador
   │
   ▼
Nginx (puerto 80)
   │ proxy reverso
   ▼
Express / Node.js (puerto 3000)
   ├── API REST
   ├── Archivos estáticos de public/
   └── Multer para evidencias
             │
             ├── PostgreSQL / RDS
             └── Amazon S3 o almacenamiento local
```

El servidor entrega la interfaz desde `public/` y expone la API mediante Express. PostgreSQL almacena usuarios, incidencias, seguimientos y evidencias; los archivos pueden guardarse en Amazon S3 o en el directorio `uploads/` como respaldo local.

## Tecnologías

| Tecnología | Uso |
|---|---|
| Node.js y Express | Servidor web y API REST |
| PostgreSQL / Amazon RDS | Base de datos relacional |
| `pg` | Conexión desde Node.js a PostgreSQL |
| `multer` | Recepción de archivos de evidencia |
| `dotenv` | Variables de entorno |
| AWS SDK para JavaScript | Creación y uso de un bucket S3 |
| HTML, CSS y JavaScript | Interfaz web |
| Nginx | Proxy inverso y servicio HTTP |
| Terraform / cloud-init | Aprovisionamiento y despliegue |

## Estructura del proyecto

```text
HelpDesk/
├── public/
│   ├── index.html          # Página principal
│   ├── login.html          # Inicio de sesión
│   ├── auth.js             # Autenticación en el cliente
│   ├── solicitante.html    # Panel del solicitante
│   ├── solicitante.js      # Operaciones del solicitante
│   ├── soporte.html        # Panel de soporte
│   ├── soporte.js          # Operaciones del personal de soporte
│   └── styles.css          # Estilos compartidos
├── terraform/
│   └── user_data.tftpl     # Script de aprovisionamiento EC2
├── server.js               # Servidor Express y API REST
├── Tabla_Registros.sql     # Esquema y datos de demostración
├── Tablas.pgerd            # Modelo editable de la base de datos
├── Tablas.pgerd.png        # Diagrama de la base de datos
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Modelo de datos

La base de datos contiene cuatro entidades principales:

- `usuarios`: información personal, credenciales y rol.
- `incidencias`: folio, solicitante, responsable, asunto, descripción, categoría, prioridad, estado y fecha.
- `seguimientos`: comentarios y estados registrados a lo largo del ciclo de vida de una incidencia.
- `evidencias`: nombre y ruta de los archivos asociados a una incidencia.

![Modelo de base de datos](Tablas.pgerd.png)

## Requisitos

### Ejecución local

- Node.js 18 o superior.
- PostgreSQL 13 o superior.
- npm.
- Git.

### Despliegue en AWS

- Cuenta AWS con permisos para EC2, RDS, S3 y recursos de red.
- Terraform.
- Credenciales AWS configuradas en el entorno.

## Instalación local

### 1. Clonar el repositorio

```bash
git clone https://github.com/JairCadenas/HelpDesk.git
cd HelpDesk
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Crear la base de datos

Crea una base de datos llamada, por ejemplo, `helpdesk`:

```sql
CREATE DATABASE helpdesk;
```

Importa el esquema y los datos de demostración:

```bash
psql -U postgres -d helpdesk -f Tabla_Registros.sql
```

También puede ejecutarse el contenido de `Tabla_Registros.sql` desde pgAdmin u otra herramienta compatible.

### 4. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_contraseña
DB_NAME=helpdesk

# Opcionales: si se omiten, las evidencias se guardan localmente
S3_BUCKET_NAME=
AWS_REGION=us-east-1
```

### 5. Iniciar la aplicación

```bash
node server.js
```

El servidor verifica la conexión a PostgreSQL e inicia automáticamente el esquema si las tablas no existen. Cuando esté activo, abre:

<http://localhost:3000>

## Usuarios de prueba

Los usuarios incluidos en `Tabla_Registros.sql` son:

| Usuario | Contraseña | Rol |
|---|---|---|
| `solicitante1` | `1234` | Solicitante |
| `solicitante2` | `1234` | Solicitante |
| `soporte1` | `1234` | Soporte |

> Las credenciales anteriores son únicamente para demostración. Antes de llevar el proyecto a producción, cifra las contraseñas y reemplaza la autenticación actual por sesiones o tokens seguros.

## Uso

### Solicitante

1. Inicia sesión con una cuenta de solicitante.
2. Registra una incidencia indicando asunto, descripción, categoría y prioridad.
3. Opcionalmente agrega una evidencia.
4. Consulta el estado y el historial de sus reportes.

### Soporte

1. Inicia sesión con la cuenta de soporte.
2. Consulta todas las incidencias.
3. Filtra por estado, categoría o prioridad.
4. Asigna un responsable.
5. Cambia el estado y registra un comentario de seguimiento.

## API REST

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/login` | Valida las credenciales de un usuario |
| `GET` | `/api/incidencias` | Lista incidencias; admite filtros por estado, categoría y prioridad |
| `POST` | `/api/incidencias` | Crea una incidencia y puede adjuntar una evidencia |
| `POST` | `/api/incidencias/:id/seguimiento` | Actualiza el estado y agrega un seguimiento |
| `GET` | `/uploads/:filename` | Obtiene una evidencia desde S3 o desde el almacenamiento local |

## Almacenamiento de evidencias

Si `S3_BUCKET_NAME` está configurado y el SDK puede conectarse a AWS, las evidencias se almacenan en ese bucket y se sirven mediante `/uploads/:filename`.

Si no existe configuración S3 o ocurre un fallo de conexión, el servidor:

- Guarda temporalmente el archivo recibido.
- Lo conserva en `uploads/`.
- Registra la ruta de la evidencia en PostgreSQL.
- Intenta servir primero desde S3 y luego desde el disco local.

Es recomendable conservar permisos privados en el bucket y limitar el tamaño y los tipos MIME aceptados antes de un despliegue público.

## Despliegue con AWS y Terraform

El script `terraform/user_data.tftpl` está preparado para configurar una instancia EC2 con:

- Ubuntu y paquetes base.
- Node.js 20 LTS.
- PostgreSQL Client y Nginx.
- Clonado de este repositorio.
- Creación o detección de un bucket S3.
- Conexión a una base PostgreSQL RDS.
- Inicialización de tablas y datos de prueba.
- Variables de entorno del servidor.
- Un servicio `systemd` llamado `helpdesk`.
- Proxy reverso de Nginx en el puerto 80 hacia Express en el puerto configurado.

El script espera las variables Terraform de repositorio, RDS, S3, región y puerto de aplicación. Una vez aprovisionada la infraestructura, consulta los logs de inicialización con:

```bash
sudo tail -f /var/log/user-data.log
```

También puede comprobarse el estado del servicio:

```bash
sudo systemctl status helpdesk
sudo systemctl status nginx
```

## Seguridad

Este proyecto es una versión funcional para fines académicos o de demostración. Antes de llevarlo a producción se recomienda:

- Cifrar contraseñas con `bcrypt` o una solución equivalente.
- Implementar sesiones, JWT u otro mecanismo de autenticación y autorización.
- Validar permisos en el servidor para todos los endpoints.
- Sanitizar y validar entradas de usuario.
- Restringir tipo, extensión y tamaño de las evidencias.
- Evitar credenciales de demostración en entornos reales.
- Administrar secretos fuera del código, por ejemplo con AWS Secrets Manager.
- Configurar HTTPS, cabeceras de seguridad y protección CSRF.
- Aplicar índices, copias de seguridad y reglas de red para PostgreSQL y S3.

## Autoría

- [Jair Cadenas](https://github.com/JairCadenas)
- [Laura Toledo](https://github.com/altoledo27)
- [Carlos Rafael](https://github.com/ElmarcanitoGTR)
- [Luisa Michille Ortiz Conejo](https://github.com/Mich0-14)
- [Mochi-Pichy](https://github.com/Mochi-Pichy)
