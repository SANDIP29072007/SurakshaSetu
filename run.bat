@echo off
setlocal
cd /d "%~dp0"

if not exist ".env" (
  if exist ".env.example" (
    copy /Y ".env.example" ".env" >nul
    echo Created .env from .env.example
  )
)

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 goto :error
)

if not exist "packages\shared\dist" (
  echo Building @surakshasetu/shared...
  call npm run build --workspace=@surakshasetu/shared
  if errorlevel 1 goto :error
)

if not exist "apps\web\.next\BUILD_ID" (
  echo Building SurakshaSetu for fast startup...
  call npm run build
  if errorlevel 1 goto :error
)

echo Starting SurakshaSetu API (http://localhost:4000/api) and Web (http://localhost:3000)...
call npm run start
if errorlevel 1 goto :error
goto :eof

:error
echo.
echo Failed to start SurakshaSetu.
pause
exit /b 1

