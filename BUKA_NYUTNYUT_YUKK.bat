@echo off
cd /d "%~dp0"
echo Menyalakan server nyutnyut,YUKK di http://localhost:3000 ...
start "" http://localhost:3000
npm.cmd run start
pause
