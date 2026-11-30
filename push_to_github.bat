@echo off
title Push OrderQR to GitHub
echo ========================================================
echo   Pushing OrderQR Project to GitHub
echo   Repository: https://github.com/divyeshjethva/restaurant-saas.git
echo ========================================================
echo.
git push -u origin main --force
echo.
if %ERRORLEVEL% EQU 0 (
    echo ========================================================
    echo   SUCCESS: Project successfully pushed to GitHub!
    echo ========================================================
) else (
    echo ========================================================
    echo   If authentication failed, please sign in with GitHub
    echo   browser window or use a Personal Access Token.
    echo ========================================================
)
pause
