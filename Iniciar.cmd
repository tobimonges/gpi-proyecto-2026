@echo off
setlocal
cd /d "%~dp0"
where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo Instala Node.js 22 o posterior con npm y volve a ejecutar Iniciar.cmd.
  goto :error
)
if not exist ".env" (
  echo Crea el archivo .env a partir de .env.example y configura DATABASE_URL.
  goto :error
)
if not exist "node_modules\.bin\next.cmd" (
  call npm.cmd ci --include=dev
  if errorlevel 1 goto :error
)
if not defined PORT set "PORT=3000"
echo Iniciando Gestion de Mallas Curriculares en http://127.0.0.1:%PORT%
call npm.cmd run iniciar
if errorlevel 1 goto :error
exit /b 0

:error
echo No se pudo iniciar la aplicacion. Revisa el mensaje anterior.
pause
exit /b 1
