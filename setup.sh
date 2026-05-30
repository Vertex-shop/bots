#!/bin/bash

echo "🤖 Vertex Studio Bot - Setup"
echo "================================"
echo ""

if [ ! -f .env ]; then
    echo "❌ Archivo .env no encontrado"
    echo "📝 Creando .env desde .env.example..."
    cp .env.example .env
    echo "✅ Archivo .env creado"
else
    echo "✅ Archivo .env encontrado"
fi

echo ""
echo "📋 Configuración actual:"
echo "TOKEN=$(grep TOKEN .env | cut -d= -f2 | head -c 20)..."
echo "GUILD_ID=$(grep GUILD_ID .env | cut -d= -f2)"

echo ""
echo "⚠️ Debes reemplazar los valores en .env con:"
echo "  - TOKEN: Tu token de Discord Bot"
echo "  - GUILD_ID: ID de tu servidor Discord"

echo ""
echo "📚 Dependencias:"
npm list --depth=0

echo ""
echo "✅ Setup completado. Usa 'npm start' para ejecutar el bot."
