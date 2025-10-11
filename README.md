# Kal'O Fit

## 🐳 Run Locally with Docker
1. Copiar las variables de entorno:
```bash
cp .env-example .env
```
2. Instalar dependencias del backend:
```bash
docker compose run --rm backend npm install
```
3. Instalar dependencias del frontend:
```bash
docker compose run --rm frontend npm install
```
4. Levantar los servicios:
```bash
docker compose up
```

## 💻 Run Locally without Docker
> ⚠️ Asegúrate de cambiar el puerto si es necesario para evitar conflictos.

### Backend
```bash
cd backend
npm install
npm run start
```

### Frontend
```bash
cd ../frontend
npm install
npm run dev
```

## 📝 Notas
- El backend se ejecuta en `http://localhost:PUERTO_BACKEND`.  
- El frontend se ejecuta en `http://localhost:PUERTO_FRONTEND`.  
- Asegúrate de que ambos servicios estén corriendo para acceder a la aplicación completa.


** NOTA DE MODIFICACION ***