# 🤖 Vertex Studio Bot

Bot oficial de **Vertex Studio** y **All Shop**.

## ⚙️ Instalación

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
Copia `.env.example` a `.env` y rellena con tus valores:
```bash
cp .env.example .env
```
Edita `.env` y añade:
```env
TOKEN=tu_discord_bot_token_aqui
GUILD_ID=tu_guild_id_aqui
```

### 3. Iniciar el bot
```bash
npm start        # Modo producción
npm run dev      # Modo desarrollo (con nodemon)
```

## 📋 Características

- Gestión de tickets
- Sistema de cárcel (jail)
- Perfiles de staff con notas y sanciones
- Logs de canales, roles y moderación
- Comandos slash integrados
- Sistema de bienvenida

## 🔧 Comandos Slash

- `/panel` - Envía el panel de tickets
- `/info` - Información del bot
- `/perfil` - Ver perfil de usuario
- `/nota` - Gestión de notas
- `/sancion` - Gestión de sanciones
- `/carcel` - Sistema de encarcelamiento
- `/ban` - Banear usuario
- `/kick` - Expulsar usuario
- `/ping` - Latencia del bot

## 📁 Estructura del Proyecto

```
bots/
├── index.js              # Punto de entrada del bot
├── config.js             # Configuración de canales y roles
├── package.json          # Dependencias
├── .env                  # Variables de entorno (no hacer commit)
├── .env.example          # Plantilla de variables
├── events/               # Manejadores de eventos
├── slashCommands/        # Comandos slash
├── utils/                # Utilidades
└── data/                 # Base de datos local (JSON)
```

## 🚀 Deployment en Render

1. **Sube el código a GitHub** (asegúrate de que `.env` NO está en el repo)
2. Ve a [render.com](https://render.com) y crea una cuenta
3. Click en **New +** → **Web Service**
4. Conecta tu repositorio de GitHub
5. Configura:
   - **Name**: vertex-bot (o cualquier nombre)
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. Añade **Environment Variables** en la sección de configuración:
   - `TOKEN`: Tu token de Discord Bot
   - `GUILD_ID`: ID de tu servidor Discord
7. Selecciona plan **Free** o **Paid** según necesites
8. Click en **Create Web Service**
9. ¡Tu bot estará en línea 24/7!

### ⚠️ Nota sobre Render Free
- Los servicios free se pausan después de 15 minutos de inactividad
- Para evitar pausas, usa Render Paid o cron jobs externos
- Alternativa: usa [replit.com](https://replit.com) o [railway.app](https://railway.app)

## 📝 Licencia

Todos los derechos reservados © Vertex Studio
