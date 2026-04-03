@echo off
:: Launch OpenClaude bot as administrator
powershell -Command "Start-Process powershell -ArgumentList '-NoExit', '-File', '%~dp0start-admin.ps1' -Verb RunAs"
