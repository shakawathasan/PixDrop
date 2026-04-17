@echo off
echo 🚀 PixDrop GitHub Setup
echo ========================
echo.

REM Check if Git is installed
git --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Git is not installed!
    echo.
    echo Please install Git first:
    echo 1. Go to https://git-scm.com/download/win
    echo 2. Download and install Git
    echo 3. Restart command prompt and run this script again
    echo.
    pause
    exit /b 1
)

echo ✅ Git is installed
echo.

REM Initialize repository
echo Setting up Git repository...
git init
echo ✅ Repository initialized

REM Add files
git add .
echo ✅ Files added to staging

REM Create commit
git commit -m "Initial commit: PixDrop event sharing app with Firebase integration"
echo ✅ Initial commit created

echo.
echo 🎉 Git setup complete!
echo.
echo Next steps:
echo 1. Create a new repository on GitHub called 'pixdrop'
echo 2. Copy the repository URL
echo 3. Run: git remote add origin YOUR_REPOSITORY_URL
echo 4. Run: git push -u origin main
echo.
echo 📖 See GITHUB_SETUP.md for detailed instructions
echo.
pause