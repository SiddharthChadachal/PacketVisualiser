# 📦 Network Packet Visualizer

An interactive educational web application that helps students visualize and understand how network packets work. Built with React, TailwindCSS, and modern web technologies.

> 📚 **[Documentation Index →](INDEX.md)** | ⚡ **[Quick Start →](QUICK_START.md)** | 👨‍🎓 **[Student Guide →](STUDENT_GUIDE.md)** | 🚀 **[Deployment →](DEPLOYMENT_GUIDE.md)**

## 🎯 Features

- **📝 Interactive Packet Builder**: Create custom network packets with configurable parameters
  - Set source/destination IPs and ports
  - Choose protocols (HTTP, HTTPS, DNS, PING)
  - Add custom headers and payload

- **📊 Layer Visualization**: See how data flows through the TCP/IP stack
  - Application Layer (HTTP/DNS/etc.)
  - Transport Layer (TCP/UDP)
  - Network Layer (IP)
  - Data Link Layer (Ethernet)

- **🔍 Hex Dump Viewer**: View packet bytes in hexadecimal format
  - Color-coded by layer
  - Shows packet size and structure
  - Interactive byte highlighting

- **🚀 Packet Sending Simulation**: Send real HTTP requests
  - Send to localhost or remote servers
  - View responses and round-trip time
  - Error handling and status codes

- **🎓 Educational Templates**: Pre-built packet templates for learning
  - HTTP GET/POST requests
  - DNS queries
  - ICMP Ping
  - And more!

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm (for local development)
- Modern web browser

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/your-repo-name.git
   cd your-repo-name/packet-visualizer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   - Navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## 📦 Deployment to GitHub Pages

### 🚀 Quick Deployment (GitHub Actions - Automatic)

This repository is already configured with GitHub Actions for automatic deployment!

1. **Push to main branch**
   ```bash
   git push origin main
   ```

2. **Enable GitHub Pages**
   - Go to Settings → Pages
   - Source: Select **GitHub Actions**
   - Save

3. **Access your app**
   - Visit: `https://yourusername.github.io/PacketVisualiser/`
   - Share this URL with your students!

📖 **See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for detailed instructions and alternative deployment options.**

### Alternative: Manual Deployment

```bash
npm run deploy
```

Then enable GitHub Pages with `gh-pages` branch.

### Other Platforms

- **Vercel**: Import repo → Auto-deploy ✨
- **Netlify**: Import repo → Set build to `npm run build` → Deploy 🚀

## 👨‍🎓 For Students

📖 **See [STUDENT_GUIDE.md](STUDENT_GUIDE.md) for a detailed guide on how to use this tool for learning!**

## 🎓 How to Use

### 1. Build a Packet
- Choose a protocol template (HTTP, DNS, etc.) or create custom
- Configure source and destination IPs
- Set ports and headers
- Add optional payload

### 2. Visualize Layers
- See how data is encapsulated through network layers
- Each layer shows relevant information
- Color-coded for easy understanding

### 3. View Hex Dump
- See the binary representation of your packet
- Hover over bytes to see details
- Understand packet structure at byte level

### 4. Send the Packet
- **Option A**: Send to your localhost (requires local server)
- **Option B**: Try with the example API (JSONPlaceholder)
- View response time and data

## 🛠️ Technologies Used

- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **TailwindCSS** - Styling
- **Fetch API** - Network requests
- **gh-pages** - GitHub Pages deployment

## 📚 Educational Use

This tool is perfect for:
- Computer networking courses
- Self-learning network protocols
- Understanding TCP/IP stack
- Visualizing HTTP requests/responses
- Teaching packet structure and headers

### Key Learning Concepts
- ✅ OSI Model and TCP/IP layers
- ✅ Packet encapsulation/decapsulation
- ✅ IP addressing and routing
- ✅ TCP vs UDP protocols
- ✅ HTTP request/response cycle
- ✅ Port numbers and their significance
- ✅ Packet headers and their fields

## ⚠️ Important Notes

### CORS Considerations
When sending packets to localhost or custom servers:
- Your local server must have CORS enabled
- Or use the browser with CORS disabled (for testing only)
- Production APIs should have proper CORS headers

### Limitations
- This is a **simulation/visualization** tool, not a raw packet manipulation tool
- Uses browser's Fetch API (HTTP/HTTPS only, no raw TCP/UDP/ICMP)
- Cannot capture actual network packets (browser security limitation)
- Best for learning HTTP protocol and packet structure visualization

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📄 License

MIT License - feel free to use for educational purposes!

## 🙏 Acknowledgments

- Built for educational purposes
- Inspired by Wireshark and network analysis tools
- Uses public APIs for testing (JSONPlaceholder)

## 📞 Support

If you encounter issues:
1. Check that all dependencies are installed
2. Ensure you're using Node.js 16+
3. Try clearing npm cache: `npm cache clean --force`
4. Open an issue on GitHub

---

**Happy Learning! 🎓📦**

Made with ❤️ for students learning computer networking
