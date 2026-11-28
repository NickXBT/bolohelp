@echo off
setlocal
echo ========================================================
echo        BOLOHELP - GITHUB PUSH ASSISTANT
echo   Built for Scaler x Wispr: India Runs on Voice Hackathon
echo ========================================================
echo.

set /p REPO_URL="Enter your GitHub Repository URL (e.g. https://github.com/NickXBT/bolohelp.git): "

if "%REPO_URL%"=="" (
    echo [ERROR] No repository URL entered. Exiting.
    pause
    exit /b 1
)

echo.
echo [1/3] Setting remote origin to: %REPO_URL%
git remote remove origin 2>nul
git remote add origin %REPO_URL%

echo [2/3] Ensuring branch is set to main...
git branch -M main

echo [3/3] Pushing to GitHub...
git push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================================
    echo   [SUCCESS] Code successfully pushed to GitHub!
    echo   Hackathon judges can now inspect your repository!
    echo ========================================================
) else (
    echo.
    echo [NOTICE] If push failed due to authentication, run:
    echo   git push -u origin main
    echo in your terminal and complete the GitHub browser sign-in.
)

echo.
pause
