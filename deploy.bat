@echo off
echo 🎵 Auralis Deployment Helper
echo ================================
echo.

cd /d "C:\Users\moham\Downloads\my cline ai projects\auralis"
echo 📁 Working in: %CD%

REM Initialize git if needed
if not exist ".git" (
    echo 🔧 Initializing git...
    git init
    echo ✅ Git initialized
) else (
    echo ✅ Git already initialized
)

REM Stage and commit
echo 📦 Staging files...
git add .
git status --porcelain >nul 2>&1
if not errorlevel 1 (
    git commit -m "Auralis v1.0 - %date%"
    echo ✅ Committed
) else (
    echo No changes to commit
)

REM Check for GitHub CLI
where gh >nul 2>&1
if %errorlevel% equ 0 (
    echo 🐙 GitHub CLI found
    gh auth status >nul 2>&1
    if errorlevel 1 (
        echo 🔐 Please authenticate with GitHub...
        gh auth login
    )
    
    REM Get username
    for /f "tokens=*" %%u in ('gh api user --jq .login 2^>nul') do set GH_USER=%%u
    if "%GH_USER%"=="" (
        echo ❌ Could not get GitHub username. Run: gh auth login
        pause
        exit /b 1
    }
    
    echo 👤 GitHub user: %GH_USER%
    
    REM Check if repo exists
    gh repo view "%GH_USER%/auralis" >nul 2>&1
    if errorlevel 1 (
        echo 📦 Creating GitHub repository...
        gh repo create auralis --public --source=. --remote=origin --push
    ) else (
        echo 📤 Pushing updates...
        git push -u origin main
    }
) else (
    echo ⚠️ GitHub CLI not found. Manual steps:
    echo   1. Go to github.com/new and create repo named 'auralis'
    echo   2. Run: git remote add origin https://github.com/YOUR_USERNAME/auralis.git
    echo   3. Run: git push -u origin main
)

echo.
echo 🚀 Ready for Vercel!
echo ================================
echo 1. Go to: https://vercel.com
echo 2. Sign up with GitHub
echo 3. Click 'Add New...' > Project
echo 4. Import your 'auralis' repository
echo 4. Click Deploy
echo.
echo ⏱️  Deploy takes ~30 seconds
echo 🎉 You'll get a URL like: https://auralis-xxx.vercel.app
echo.
echo ✨ Done! Share the URL with friends.
pause