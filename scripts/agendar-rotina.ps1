# Cria (ou atualiza) uma tarefa no Agendador do Windows que roda a rotina do AI-Ultimate uma vez por dia.
# A rotina só coleta dados públicos e gera o relatório; não envia nada e não chama IA.
# Uso (PowerShell, na pasta do projeto):  .\scripts\agendar-rotina.ps1 -Hora "08:00"
# Para remover:                            Unregister-ScheduledTask -TaskName "AI-Ultimate rotina" -Confirm:$false
param([string]$Hora = "08:00")

$ErrorActionPreference = "Stop"
$pasta = Split-Path -Parent $PSScriptRoot
$node = (Get-Command node).Source
$acao = New-ScheduledTaskAction -Execute $node -Argument "motor/cli.mjs rotina --quieto" -WorkingDirectory $pasta
$gatilho = New-ScheduledTaskTrigger -Daily -At $Hora
$ajustes = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 1)
Register-ScheduledTask -TaskName "AI-Ultimate rotina" -Action $acao -Trigger $gatilho -Settings $ajustes -Description "Coleta diária do AI-Ultimate (radar, internacionais, tendências, relatório)" -Force | Out-Null
Write-Output "Tarefa 'AI-Ultimate rotina' agendada para $Hora todos os dias, na pasta $pasta."
