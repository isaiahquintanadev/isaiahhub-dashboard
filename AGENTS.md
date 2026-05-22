# AGENTS.md

## Idioma de trabajo

El idioma principal del proyecto es el español.

Todas las explicaciones, resúmenes de cambios, documentación interna y comentarios generales deben escribirse en español.

El código puede usar nombres técnicos en inglés cuando sea lo más estándar en el ecosistema:

- `dashboard`
- `metrics`
- `services`
- `alerts`
- `workers`
- `docker`
- `system`
- `storage`
- `health`
- `status`
- `history`

Las respuestas al desarrollador deben ser claras, breves, prácticas y directas.

---

## Identidad del proyecto

Nombre del repositorio:

- `isaiahhub-dashboard`

Nombre público del producto:

- `IsaiahHub Dashboard`

IsaiahHub Dashboard es un dashboard personal self-hosted para monitorizar y gestionar un mini servidor doméstico basado en un Lenovo ThinkCentre M710q Tiny con Debian.

El proyecto debe funcionar como un hub central para:

- monitorización del sistema
- estado de Docker
- estado de servicios self-hosted
- alertas
- métricas históricas
- futuras automatizaciones
- futuros workers
- futuras herramientas personales

---

## Contexto real del servidor

El dashboard se desplegará en un mini servidor doméstico con este contexto:

- Equipo: Lenovo ThinkCentre M710q Tiny.
- Sistema operativo: Debian.
- Disco principal NVMe:
  - sistema operativo
  - Docker
  - apps
  - configuraciones
  - base de datos de apps
- SSD SATA secundario de aproximadamente 1TB:
  - montado en `/mnt/storage`
  - usado para datos grandes
  - usado por Nextcloud para almacenar archivos reales
- Nextcloud funcionando en Docker.
- Portainer funcionando.
- Cloudflare Tunnel funcionando.
- Dominio actual para Nextcloud:
  - `cloud.isaiahhub.com`

Arquitectura actual del servidor:

- NVMe → sistema, Docker, MariaDB, apps y configuraciones.
- SSD SATA → datos grandes, fotos, documentos y datos de Nextcloud.

---

## Stack técnico obligatorio

El proyecto debe usar:

- Next.js App Router
- TypeScript
- TailwindCSS
- shadcn/ui
- Recharts
- Docker
- SQLite como base de datos estable para métricas e histórico local
- APIs internas de Next.js
- Worker o proceso periódico para recopilar métricas

No introducir frameworks pesados salvo que sea estrictamente necesario.

No usar inicialmente:

- Grafana
- Prometheus
- Kubernetes
- soluciones enterprise complejas
- arquitecturas innecesariamente grandes

---

## Objetivo funcional

Crear un dashboard moderno, visual, responsive, oscuro, premium y ampliable para monitorizar el servidor.

Debe permitir ver de forma rápida:

- salud general del servidor
- temperatura CPU
- uso CPU
- uso RAM
- uptime
- espacio del NVMe
- espacio del SSD SATA
- carga del sistema
- estado de red
- estado de Docker
- estado de Nextcloud
- estado de Cloudflare Tunnel
- alertas activas
- histórico de métricas

---

## Arquitectura deseada

No hacer polling constante desde el frontend para recopilar métricas.

La arquitectura correcta es:

1. Un backend/worker recopila métricas periódicamente.
2. Las métricas se guardan en base de datos.
3. Las APIs internas leen datos actuales e históricos.
4. El frontend consulta las APIs internas.
5. El frontend muestra datos, cards y gráficas.

El frontend puede refrescar datos cada cierto tiempo, pero no debe ser el responsable de medir el sistema directamente.

---

## Base de datos

Usar SQLite como base de datos principal del proyecto porque:

- es simple
- requiere poca configuración
- es suficiente para métricas locales
- facilita el self-hosting
- facilita backups
- reduce complejidad operativa
- evita mantener otro servicio de base de datos solo para un dashboard doméstico

SQLite no debe tratarse como una solución temporal ni como una fase previa obligatoria antes de migrar a otra base de datos. Para este proyecto local en casa, la decisión por defecto es mantener SQLite salvo que aparezca una necesidad real y concreta que lo justifique.

No introducir PostgreSQL, MySQL, MariaDB, InfluxDB u otra base de datos externa solo por anticipar un posible crecimiento futuro.

La base de datos debe almacenar, como mínimo:

- métricas actuales
- histórico de métricas
- alertas
- estado de servicios si procede

Modelo inicial recomendado:

```sql
CREATE TABLE system_metrics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,

  cpu_usage REAL,
  ram_usage REAL,
  ram_total_mb INTEGER,
  ram_used_mb INTEGER,

  cpu_temp REAL,
  load_1 REAL,
  load_5 REAL,
  load_15 REAL,

  nvme_used_percent REAL,
  nvme_total_gb REAL,
  nvme_used_gb REAL,

  storage_used_percent REAL,
  storage_total_gb REAL,
  storage_used_gb REAL,

  uptime_seconds INTEGER
);

CREATE TABLE alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  type TEXT NOT NULL,
  severity TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  resolved INTEGER DEFAULT 0
);
```

Métricas iniciales del sistema

El dashboard debe recopilar y mostrar:

temperatura CPU
uso CPU
uso RAM
RAM total
RAM usada
uptime
carga del sistema
espacio usado del NVMe
espacio usado del SSD SATA en /mnt/storage
estado básico de red
fecha/hora de última actualización

En Debian se pueden obtener datos usando comandos del sistema como:

sensors
free
df
uptime
/proc/stat
/proc/meminfo
/proc/loadavg

Siempre que sea posible, preferir lecturas estables desde /proc o comandos estándar de Linux.

Docker

El dashboard debe incluir un módulo Docker con:

contenedores activos
contenedores parados
estado
nombres
imagen
reinicios
uptime del contenedor
logs rápidos en una vista sencilla
consumo básico si es viable sin complejidad excesiva

Se pueden usar comandos como:

docker ps
docker inspect
docker stats --no-stream
docker logs --tail

No implementar acciones destructivas al principio.

Evitar inicialmente:

eliminar contenedores
borrar volúmenes
reiniciar servicios desde la UI
modificar configuraciones sensibles

Primero debe ser un dashboard de lectura y monitorización.

Servicios iniciales

El dashboard debe comprobar el estado de:

Nextcloud
Cloudflare Tunnel
Docker
Portainer, si procede

La comprobación puede hacerse mediante:

HTTP healthcheck
comando systemctl
comprobación de contenedor Docker
ping o petición local
estado del servicio cloudflared

Para Cloudflare Tunnel, comprobar si el servicio está activo localmente.

Para Nextcloud, comprobar si responde correctamente desde la URL local o pública configurada.

Alertas

El sistema debe soportar alertas por Gmail.

Alertas iniciales:

temperatura CPU alta
espacio bajo en NVMe
espacio bajo en SSD SATA
Nextcloud caído
Cloudflare Tunnel caído
Docker caído
contenedor importante caído

Las alertas deben:

guardarse en base de datos
tener severidad
tener mensaje claro
evitar spam
no enviar correos repetidos constantemente por el mismo problema

Niveles recomendados:

info
warning
critical

Ejemplos de umbrales iniciales:

CPU temperature warning: 75ºC
CPU temperature critical: 85ºC
disk warning: 80%
disk critical: 90%

Estos umbrales deben estar centralizados en una configuración editable.

Diseño visual

El diseño debe ser:

oscuro
moderno
premium
limpio
visual
responsive
claro desde un vistazo
optimizado para pantallas grandes
usable en móvil

Estilo visual deseado:

fondo oscuro con gradientes suaves
cards con bordes sutiles
glassmorphism ligero
sombras suaves
acentos azulados, violetas o cyan
buen espaciado
números grandes para métricas importantes
badges de estado
iconos de Lucide React
gráficas limpias con Recharts

Evitar:

interfaces saturadas
tablas enormes como vista principal
colores excesivos
dashboards estilo enterprise antiguo
diseño plano sin jerarquía visual
Componentes recomendados

Crear componentes reutilizables como:

MetricCard
StatusCard
ServiceStatusCard
DiskUsageCard
TemperatureChart
CpuChart
RamChart
DockerContainersTable
AlertList
SectionHeader
DashboardShell

Los componentes deben ser simples, composables y fáciles de mantener.

Estructura recomendada

Estructura inicial sugerida:

src/
├─ app/
│  ├─ page.tsx
│  ├─ api/
│  │  ├─ system/
│  │  │  ├─ current/route.ts
│  │  │  └─ history/route.ts
│  │  ├─ docker/route.ts
│  │  ├─ services/route.ts
│  │  └─ alerts/route.ts
├─ components/
│  ├─ dashboard/
│  │  ├─ MetricCard.tsx
│  │  ├─ StatusCard.tsx
│  │  ├─ DiskUsageCard.tsx
│  │  ├─ TemperatureChart.tsx
│  │  ├─ CpuChart.tsx
│  │  ├─ RamChart.tsx
│  │  ├─ DockerContainersTable.tsx
│  │  └─ AlertList.tsx
│  └─ layout/
│     └─ DashboardShell.tsx
├─ lib/
│  ├─ db.ts
│  ├─ system.ts
│  ├─ docker.ts
│  ├─ services.ts
│  ├─ alerts.ts
│  └─ config.ts
├─ workers/
│  └─ collect-metrics.ts
├─ types/
│  └─ metrics.ts
└─ scripts/
   └─ init-db.ts

La estructura puede adaptarse, pero debe mantenerse clara y modular.

APIs internas recomendadas

Crear endpoints internos como:

GET /api/system/current
GET /api/system/history
GET /api/docker
GET /api/services
GET /api/alerts

/api/system/current debe devolver el estado actual.

/api/system/history debe devolver datos históricos preparados para gráficas.

/api/docker debe devolver estado resumido de contenedores.

/api/services debe devolver estado de servicios importantes.

/api/alerts debe devolver alertas activas o recientes.

Worker de métricas

Debe existir un proceso periódico encargado de recopilar métricas.

Puede implementarse inicialmente como script Node/TypeScript ejecutado con cron o como proceso separado en Docker.

Responsabilidades:

leer métricas del sistema
leer estado de Docker
leer estado de servicios
guardar métricas en SQLite
generar alertas si se superan umbrales
enviar email si procede

No meter toda la lógica de recopilación dentro de componentes React.

No hacer que las páginas dependan directamente de comandos de sistema.

Docker y self-hosting

El proyecto debe estar preparado para desplegarse en Docker.

Archivos deseables:

Dockerfile
docker-compose.yml
.env.example

El contenedor debe poder acceder a lo necesario para leer métricas del host.

Tener cuidado con:

permisos
acceso al socket de Docker
rutas montadas
acceso a /mnt/storage
seguridad del servidor

No exponer APIs sensibles públicamente sin protección.

Seguridad

Este dashboard puede exponer información sensible del servidor.

Reglas:

No mostrar secretos en frontend.
No exponer variables de entorno.
No devolver tokens en APIs.
No añadir acciones destructivas sin confirmación explícita.
No permitir control remoto peligroso en la primera versión.
No hacer públicos endpoints críticos sin autenticación.
No incluir claves reales en el repositorio.
Usar .env.example para documentar variables.

Variables sensibles que nunca deben commitearse:

claves de Gmail
tokens
passwords
claves de Cloudflare
credenciales de base de datos
secretos de sesión
Variables de entorno

Crear .env.example con variables como:

DATABASE_PATH="./data/isaiahhub.sqlite"

NEXT_PUBLIC_APP_NAME="IsaiahHub Dashboard"

METRICS_INTERVAL_SECONDS="60"

CPU_TEMP_WARNING="75"
CPU_TEMP_CRITICAL="85"

DISK_USAGE_WARNING="80"
DISK_USAGE_CRITICAL="90"

NEXTCLOUD_URL="https://cloud.isaiahhub.com"

GMAIL_USER=""
GMAIL_APP_PASSWORD=""
ALERT_EMAIL_TO=""

No crear .env con valores reales.

Prioridades de desarrollo

Orden recomendado:

Crear layout base oscuro y premium.
Crear cards visuales con datos mock.
Crear API /api/system/current.
Leer métricas reales del sistema.
Mostrar métricas reales en el dashboard.
Configurar SQLite e inicialización de base de datos.
Crear worker para guardar histórico.
Crear gráficas con Recharts.
Añadir estado Docker.
Añadir estado de servicios.
Añadir alertas locales.
Añadir alertas por Gmail.
Preparar Dockerfile y docker-compose.
Añadir autenticación o protección de acceso.
Reglas de implementación

Mantener el código simple.

Preferir soluciones explícitas antes que abstracciones prematuras.

No sobrediseñar.

No añadir dependencias innecesarias.

No introducir una arquitectura demasiado compleja.

Cada módulo debe ser entendible de forma aislada.

Separar claramente:

lectura de métricas
persistencia
APIs
UI
alertas
configuración

Usar TypeScript de forma estricta cuando sea razonable.

Validar datos de APIs con zod si aporta claridad.

Estilo de código

Usar:

componentes funcionales
TypeScript
nombres claros
funciones pequeñas
imports con alias @/
componentes reutilizables
tipos compartidos en src/types

Evitar:

archivos enormes
lógica de servidor dentro de componentes visuales
duplicación innecesaria
comentarios obvios
nombres ambiguos
mezclar UI con comandos de sistema
Estilo de UI

Usar shadcn/ui como base.

Usar TailwindCSS para estilos.

Usar Recharts para gráficas.

Usar Lucide React para iconos.

Las métricas importantes deben verse rápido.

Ejemplo de jerarquía visual:

arriba: estado global del servidor
después: cards principales
después: gráficas
después: Docker/servicios
después: alertas/logs
Responsive

El dashboard debe estar optimizado para:

móvil
portátil
escritorio
pantallas grandes

En móvil:

cards en una columna
gráficas adaptadas
tablas con scroll horizontal si es necesario
navegación sencilla

En escritorio:

grid amplio
cards en varias columnas
gráficas grandes
uso eficiente del espacio
Futuras ampliaciones

El proyecto debe quedar preparado para añadir en el futuro:

scraper de pisos Idealista/Fotocasa
workers personalizados
logs centralizados
automatizaciones
backups
bots
IA
métricas de apps propias
control de servicios
panel para tareas programadas
panel de estado de backups
panel de almacenamiento multimedia

No implementar estas funcionalidades todavía salvo que se pidan expresamente.

Pero la arquitectura debe permitir añadir módulos nuevos sin rehacer todo.

Criterio para tomar decisiones

Cuando haya varias opciones, elegir la que sea:

más simple
más mantenible
más fácil de desplegar en Debian con Docker
más fácil de entender por IA/Codex
suficientemente buena para un servidor doméstico
ampliable sin sobrediseñar
Qué evitar

Evitar:

usar Grafana o Prometheus en la fase inicial
añadir colas complejas
añadir microservicios innecesarios
meter Kubernetes
depender de servicios cloud innecesarios
usar soluciones que compliquen el self-hosting
crear UI genérica sin personalidad
implementar acciones peligrosas de administración demasiado pronto
Comandos habituales

Comandos de desarrollo:

npm run dev

Build:

npm run build

Lint:

npm run lint

Producción:

npm run start

Inicialización futura de base de datos:

npm run db:init

Worker futuro:

npm run worker:metrics

Si estos scripts no existen todavía, crearlos cuando sea necesario.

Entregables esperados en cada tarea

Cuando se haga una tarea, explicar brevemente:

qué se ha cambiado
qué archivos se han tocado
cómo probarlo
si queda algo pendiente

No dar explicaciones largas salvo que se pidan.

Filosofía general

Este proyecto debe sentirse como un producto personal premium para controlar el servidor doméstico.

Debe ser bonito, útil y fácil de ampliar.

Primero debe funcionar bien con pocas piezas.

Después podrá crecer hacia un hub más completo.
