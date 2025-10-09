# 🚀 Deployment Guide - Network Packet Visualizer

This guide will help you deploy the Network Packet Visualizer to GitHub Pages so your students can access it directly from the web.

## 📋 Prerequisites

- GitHub account
- Git installed on your computer
- Node.js 16+ installed (optional, for local testing)

## 🎯 Deployment Steps

### Method 1: Automatic Deployment with GitHub Actions (Recommended)

This repository is already configured with GitHub Actions for automatic deployment!

#### Steps:

1. **Push to Main Branch**
   ```bash
   git add .
   git commit -m "Deploy packet visualizer"
   git push origin main
   ```

2. **Enable GitHub Pages**
   - Go to your repository on GitHub
   - Click on **Settings** → **Pages**
   - Under "Source", select **GitHub Actions**
   - Save the settings

3. **Wait for Deployment**
   - Go to the **Actions** tab in your repository
   - You'll see a workflow running
   - Wait for it to complete (usually 1-2 minutes)

4. **Access Your App**
   - Your app will be live at: `https://yourusername.github.io/PacketVisualiser/`
   - Share this URL with your students!

### Method 2: Manual Deployment with gh-pages

1. **Install dependencies** (if not done already)
   ```bash
   npm install
   ```

2. **Deploy**
   ```bash
   npm run deploy
   ```

3. **Enable GitHub Pages**
   - Go to Settings → Pages
   - Source: Select `gh-pages` branch
   - Save

4. **Access at**: `https://yourusername.github.io/PacketVisualiser/`

## 🔧 Configuration

The app is pre-configured for the repository name `PacketVisualiser`. If you've renamed the repository, update `vite.config.js`:

```javascript
export default defineConfig({
  plugins: [react()],
  base: '/your-new-repo-name/', // Update this
})
```

## 🌐 Alternative Deployment Options

### Vercel (Easiest)

1. Go to [vercel.com](https://vercel.com)
2. Sign in with GitHub
3. Click "New Project"
4. Select your repository
5. Click "Deploy"
6. Done! ✨

Your app will be live at: `https://your-project.vercel.app`

### Netlify

1. Go to [netlify.com](https://netlify.com)
2. Sign in with GitHub
3. Click "New site from Git"
4. Select your repository
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Click "Deploy"

Your app will be live at: `https://your-project.netlify.app`

## 📱 Sharing with Students

Once deployed, share the URL with your students. They can:
- Access it on any device (laptop, tablet, phone)
- No installation required
- Works in any modern browser
- Bookmark it for easy access

## ✅ Verification

After deployment, test the app:
1. Open the deployment URL
2. Try building a packet
3. Click "Try with Example API"
4. Verify response is received

## 🐛 Troubleshooting

### Deployment Failed
- Check the Actions tab for error logs
- Ensure all dependencies are listed in `package.json`
- Verify Node.js version is 16 or higher

### 404 Error
- Make sure GitHub Pages is enabled
- Verify the `base` path in `vite.config.js` matches your repo name
- Check if the deployment workflow completed successfully

### Blank Page
- Check browser console for errors
- Verify the base path is correct
- Clear browser cache and reload

## 🎓 For Students

Students can access the app by:
1. Opening the deployment URL in their browser
2. No sign-up or installation required
3. Works on mobile devices too!

### Recommended Browsers
- Chrome
- Firefox
- Safari
- Edge

## 📞 Support

If you encounter issues:
1. Check the repository's Issues page
2. Review GitHub Actions logs
3. Verify all steps were followed correctly

---

**Happy Teaching! 🎓**

Your app is now live and accessible to all your students!
