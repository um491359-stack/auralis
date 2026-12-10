<#>
.SYNOPSIS
    Auralis Deployment Helper - Prepares and deploys to Vercel via GitHub

.DESCRIPTION
    This script:
    1. Initializes git (if needed)
    2. Commits all changes
    3. Creates GitHub repo (requires gh CLI)
    4. Pushes to GitHub
    4. Opens Vercel for deployment

.PREREQUISITES
    - Git installed
    - GitHub CLI (gh) installed: winget install GitHub.cli
    - GitHub account
    - Vercel account (free at vercel.com)

.NOTES
    Run from project root: .\deploy.ps1
#>

param(
    [string]$GitHubUsername = "",
    [string]$RepoName = "auralis",
    [switch]$SkipGitHubCLI
)

Write-Host "🎵 Auralis Deployment Helper" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

# Check if we're in the right directory
$ProjectPath = "C:\Users\moham\Downloads\my cline ai projects\auralis"
Set-Location $ProjectPath
Write-Host "📁 Working in: $ProjectPath" -ForegroundColor Green

# 1. Initialize git if needed
if (-not (Test-Path ".git")) {
    Write-Host "🔧 Initializing git..." -ForegroundColor Yellow
    git init
    Write-Host "✅ Git initialized" -ForegroundColor Green
} else {
    Write-Host "✅ Git already initialized" -ForegroundColor Green
}

# 2. Check .gitignore exists
if (-not (Test-Path ".gitignore")) {
    Write-Host "⚠️  No .gitignore found - creating one..." -ForegroundColor Yellow
    @"
# dependencies
node_modules
.pnp
.pnp.js

# testing
coverage

# next.js
.next/
out/
build

# production
dist

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local
.env

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts

# IDE
.idea
.vscode
*.swp
*.swo
"@ | Set-Content -Path ".gitignore" -Encoding UTF8
    Write-Host "✅ .gitignore created" -ForegroundColor Green
}

# 3. Stage and commit
Write-Host "📦 Staging files..." -ForegroundColor Yellow
git add .
$status = git status --porcelain
if ($status) {
    $commitMsg = "Auralis v1.0 - $(Get-Date -Format 'yyyy-MM-dd')"
    git commit -m $commitMsg
    Write-Host "✅ Committed: $commitMsg" -ForegroundColor Green
} else {
    Write-Host "ℹ️  No changes to commit" -ForegroundColor Yellow
}

# 4. GitHub setup
if (-not $SkipGitHubCLI) {
    # Check if gh CLI is installed
    if (Get-Command gh -ErrorAction SilentlyContinue) {
        Write-Host "🐙 GitHub CLI found" -ForegroundColor Green
        
        # Check auth status
        $authStatus = gh auth status 2>$null
        if (-not $authStatus) {
            Write-Host "🔐 Please authenticate with GitHub..." -ForegroundColor Yellow
            gh auth login
        }
        
        # Get username if not provided
        if (-not $GitHubUsername) {
            $GitHubUsername = (gh api user --jq .login 2>$null)
            if (-not $GitHubUsername) {
                Write-Host "❌ Could not get GitHub username. Run: gh auth login" -ForegroundColor Red
                exit 1
            }
        }
        
        Write-Host "👤 GitHub user: $GitHubUsername" -ForegroundColor Cyan
        
        # Check if repo exists
        $repoExists = gh repo view "$GitHubUsername/auralis" 2>$null
        if (-not $repoExists) {
            Write-Host "📦 Creating GitHub repository..." -ForegroundColor Yellow
            gh repo create auralis --public --source=. --remote=origin --push
            Write-Host "✅ Repository created and pushed!" -ForegroundColor Green
        } else {
            Write-Host "📤 Repository exists, pushing updates..." -ForegroundColor Yellow
            git push -u origin main
            Write-Host "✅ Pushed to GitHub!" -ForegroundColor Green
        }
    } else {
        Write-Host "⚠️  GitHub CLI not found. Manual steps needed:" -ForegroundColor Yellow
        Write-Host "   1. Go to github.com/new and create repo named 'auralis'" -ForegroundColor Gray
        Write-Host "   2. Run: git remote add origin https://github.com/YOUR_USERNAME/auralis.git" -ForegroundColor Gray
        Write-Host "   3. Run: git push -u origin main" -ForegroundColor Gray
    }
}

# 5. Vercel deployment info
Write-Host "`n🚀 Ready for Vercel!" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host "1. Go to: https://vercel.com" -ForegroundColor White
Write-Host "2. Sign up with GitHub" -ForegroundColor White
Write-Host "3. Click 'Add New...' → Project" -ForegroundColor White
Write-Host "4. Import your 'auralis' repository" -ForegroundColor White
Write-Host "5. Click Deploy" -ForegroundColor White
Write-Host "`n⏱️  Deploy takes ~30 seconds" -ForegroundColor Yellow
Write-Host "🎉 You'll get a URL like: https://auralis-xxx.vercel.app" -ForegroundColor Cyan

# 6. Open browser (optional)
$openBrowser = Read-Host "`nOpen Vercel in browser? (y/n)"
if ($openBrowser -eq 'y') {
    Start-Process "https://vercel.com/new"
}

Write-Host "`n✨ Done! Share the URL with friends.`n" -ForegroundColor Green