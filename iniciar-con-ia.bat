@echo off
title Aventura 1 CB - Tutor IA NVIDIA Nemotron
cd /d "%~dp0"
echo Revisando el servidor de Aventura 1 CB...
powershell.exe -NoLogo -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; try { $r=Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:3000/api/nvidia/config' -TimeoutSec 2; $c=$r.Content | ConvertFrom-Json; if ($c.configured -is [bool]) { exit 0 }; exit 2 } catch { if ($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 404) { exit 2 }; exit 1 }"
if errorlevel 2 goto server_incompatible
if errorlevel 1 goto start_server
goto open_app

:start_server
echo Iniciando Aventura 1 CB en http://127.0.0.1:3000 ...
start "" /b node server.js
timeout /t 3 /nobreak >nul
powershell.exe -NoLogo -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; try { $r=Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:3000/api/nvidia/config' -TimeoutSec 2; $c=$r.Content | ConvertFrom-Json; if ($c.configured -is [bool]) { exit 0 }; exit 2 } catch { if ($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 404) { exit 2 }; exit 1 }"
if errorlevel 2 goto server_incompatible
if errorlevel 1 goto server_failed

:open_app
start "" "http://127.0.0.1:3000"
echo.
echo Para otra computadora, usa la direccion de red que muestra el servidor y el puerto 3000.
echo No abras la app con Live Server de VS Code ni con otro puerto.
echo Si Windows pregunta, permite el acceso en redes privadas.
echo Deja esta ventana abierta mientras usas la aplicacion.
pause
exit /b 0

:server_incompatible
echo.
echo ERROR: El puerto 3000 esta ocupado por un servidor viejo o diferente.
echo Cierra la ventana del servidor anterior con Ctrl+C y vuelve a ejecutar este archivo.
echo No uses Live Server de VS Code para abrir esta aplicacion.
pause
exit /b 1

:server_failed
echo.
echo ERROR: No se pudo iniciar el servidor actualizado.
echo Comprueba que Node.js este instalado y vuelve a ejecutar este archivo.
pause
exit /b 1
