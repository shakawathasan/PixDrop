# GitHub Upload Instructions for PixDrop

## 🚀 Quick Start Guide

### Step 1: Install Git
1. Go to https://git-scm.com/download/win
2. Download the 64-bit installer
3. Run the installer with default settings
4. Restart your terminal/command prompt

### Step 2: Create GitHub Repository
1. Go to https://github.com and sign in
2. Click **"New repository"**
3. Name: `pixdrop`
4. Description: `Event sharing app with Firebase backend`
5. Make it **Public** (so others can see your work!)
6. **Don't** check any initialization options
7. Click **"Create repository"**

### Step 3: Upload Your Code
After Git is installed, open PowerShell in your PixDrop folder and run:

```powershell
# Initialize Git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: PixDrop event sharing app"

# Connect to GitHub (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/pixdrop.git

# Push to GitHub
git push -u origin main
```

## 📁 What Gets Uploaded

Your repository will include:
- ✅ Complete PixDrop application
- ✅ Firebase integration
- ✅ Professional README
- ✅ Build configuration
- ✅ All dependencies

## 🔧 After Upload

Once uploaded, anyone can:
1. Clone: `git clone https://github.com/YOUR_USERNAME/pixdrop.git`
2. Install: `npm install`
3. Run: `npm run dev`

## 🎯 Next Steps

After GitHub upload, you can:
- Deploy to Vercel/Netlify
- Share with friends/family
- Continue development
- Add more features

## ❗ Important Notes

- **Firebase Security**: You still need to set Firestore rules in Firebase Console
- **Environment Variables**: Keep your Firebase config secure
- **Testing**: Test locally before deploying

---

**Need help?** The setup script `setup-github.bat` will guide you through the process!