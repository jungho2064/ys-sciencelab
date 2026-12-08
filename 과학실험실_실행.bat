@echo off
chcp 65001 >nul
title 초등 3D 과학실험실 실행기 (YS-ScienceLab)
cd /d "%~dp0"

echo ==================================================
echo   초등 3~6학년 3D 과학실험실 (YS-ScienceLab)
echo ==================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [오류] Node.js가 설치되어 있지 않습니다.
  echo https://nodejs.org 에서 LTS 버전을 설치한 뒤 다시 실행해 주세요.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] 필요한 패키지를 처음 설치하고 있습니다...
  call npm install
  if errorlevel 1 (
    echo [오류] 패키지 설치에 실패했습니다.
    pause
    exit /b 1
  )
)

if not exist ".next\BUILD_ID" (
  echo [2/3] 실행용 빌드를 생성하고 있습니다... (약 10~20초 소요)
  call npm run build
  if errorlevel 1 (
    echo [오류] 빌드에 실패했습니다.
    pause
    exit /b 1
  )
)

powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if not errorlevel 1 (
  echo 이미 3000번 포트에서 서버가 실행 중입니다. 브라우저를 엽니다...
  start "" "http://localhost:3000"
  exit /b 0
)

echo [3/3] 과학실험실 서버를 시작합니다...
echo 잠시 후 브라우저(http://localhost:3000)가 자동으로 열립니다.
echo.
echo ※ 수업을 마칠 때는 이 검은 창을 닫으면 서버가 종료됩니다.
echo.

start "" /b cmd /c "timeout /t 2 /nobreak >nul & start "" "http://localhost:3000""
call npm run start
pause
