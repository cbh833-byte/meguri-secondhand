@echo off
chcp 65001 >nul
echo ===================================================
echo   巡日選物 MEGURI - GitHub 快速推送工具
echo ===================================================
echo.
set /p REPO_URL="請貼上您的 GitHub 專案庫網址 (例如 https://github.com/yourname/meguri-secondhand.git): "

if "%REPO_URL%"=="" (
    echo [錯誤] 網址不能為空！
    pause
    exit /b 1
)

set GIT_EXE=C:\Users\HP\.gemini\antigravity\scratch\mingit\cmd\git.exe
cd /d "C:\Users\HP\.gemini\antigravity\scratch\meguri-secondhand"

echo.
echo [1/3] 設定遠端專案庫...
"%GIT_EXE%" remote remove origin 2>nul
"%GIT_EXE%" remote add origin %REPO_URL%

echo [2/3] 切換至 main 分支...
"%GIT_EXE%" branch -M main

echo [3/3] 推送程式碼到 GitHub...
echo (若彈出 GitHub 登入視窗，請點選 Sign in with browser 授權登入)
"%GIT_EXE%" push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ===================================================
    echo [成功] 程式碼已成功推送到 GitHub！
    echo ===================================================
) else (
    echo.
    echo [提示] 若推送失敗，請確認網址是否正確，或是否具有該專案庫的寫入權限。
)

echo.
pause
