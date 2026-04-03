@echo off
:: Launch OpenClaude bridge as administrator
powershell -Command "Start-Process powershell -ArgumentList '-NoExit', '-File', '%~dp0start-admin.ps1' -Verb RunAs"
