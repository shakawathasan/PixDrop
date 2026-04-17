Write-Host "🚀 PixDrop GitHub Setup Script" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green
Write-Host ""

# Check if Git is installed
try {
    $gitVersion = git --version
    Write-Host "✅ Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Git first:" -ForegroundColor Yellow
    Write-Host "1. Go to https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "2. Download and install Git" -ForegroundColor Yellow
    Write-Host "3. Restart PowerShell and run this script again" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Setting up Git repository..." -ForegroundColor Cyan

# Initialize Git
git init
Write-Host "✅ Repository initialized" -ForegroundColor Green

# Configure Git (optional)
$username = Read-Host "Enter your GitHub username (optional)"
if ($username) {
    git config user.name "$username"
    Write-Host "✅ Git username set to: $username" -ForegroundColor Green
}

$email = Read-Host "Enter your GitHub email (optional)"
if ($email) {
    git config user.email "$email"
    Write-Host "✅ Git email set to: $email" -ForegroundColor Green
}

# Add all files
git add .
Write-Host "✅ Files added to staging" -ForegroundColor Green

# Create initial commit
git commit -m "Initial commit: PixDrop event sharing app with Firebase integration"
Write-Host "✅ Initial commit created" -ForegroundColor Green

Write-Host ""
Write-Host "🎉 Git setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Go to https://github.com and create a new repository called 'pixdrop'" -ForegroundColor Yellow
Write-Host "2. Copy the repository URL" -ForegroundColor Yellow
Write-Host "3. Run these commands:" -ForegroundColor Yellow
Write-Host "   git remote add origin YOUR_REPOSITORY_URL" -ForegroundColor Yellow
Write-Host "   git push -u origin main" -ForegroundColor Yellow
Write-Host ""
Write-Host "Need help? Check GITHUB_SETUP.md for detailed instructions!" -ForegroundColor Cyan

Read-Host "Press Enter to continue"