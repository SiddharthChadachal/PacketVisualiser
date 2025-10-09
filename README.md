# 📡 Network Packet Visualizer

An interactive educational application for visualizing and understanding network data packets. This app helps students learn networking concepts through hands-on packet generation, analysis, and real-time visualization.

## 🚀 Features

### 🎯 Core Functionality
- **Interactive Packet Builder**: Create custom packets with different protocols (TCP, UDP, ICMP)
- **Real-time Network Topology**: Visualize packet flow through network devices
- **Packet Analyzer**: Inspect and analyze captured packets with detailed layer information
- **Educational Dashboard**: Overview of network statistics and protocol information

### 📚 Educational Features
- **OSI Model Visualization**: See how data flows through different network layers
- **Protocol Comparison**: Understand differences between TCP, UDP, ICMP, and other protocols
- **Step-by-step Packet Journey**: Watch packets travel from source to destination
- **Interactive Exercises**: Hands-on learning with guided packet creation

### 🔧 Technical Features
- **WebSocket Communication**: Real-time packet simulation and updates
- **Modern UI**: Built with React, TypeScript, and Material-UI
- **Responsive Design**: Works on desktop and tablet devices
- **Localhost Integration**: Send actual packets to localhost for testing

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Material-UI** for modern UI components
- **Framer Motion** for smooth animations
- **Socket.IO Client** for real-time communication

### Backend
- **Node.js** with Express
- **Socket.IO** for WebSocket communication
- **Raw Socket** support for packet generation

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Quick Start

1. **Clone and navigate to the project**:
   ```bash
   cd /workspace
   ```

2. **Install dependencies**:
   ```bash
   npm run install-all
   ```

3. **Start the development servers**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to `http://localhost:3000`

### Manual Setup

If you prefer to set up manually:

1. **Install server dependencies**:
   ```bash
   npm install
   ```

2. **Install client dependencies**:
   ```bash
   cd client
   npm install
   cd ..
   ```

3. **Start the backend server**:
   ```bash
   npm run server
   ```

4. **Start the frontend** (in a new terminal):
   ```bash
   cd client
   npm start
   ```

## 🎮 How to Use

### 1. Dashboard
- View network statistics and recent packet activity
- Generate quick test packets (TCP, UDP, ICMP)
- Monitor connection status and data transfer

### 2. Packet Builder
- Configure packet parameters for different protocols
- Set source/destination IPs, MAC addresses, and ports
- Add custom payload data
- Generate and inspect packet structure

### 3. Network Topology
- Visualize network devices (hosts, routers, servers)
- Send packets and watch them travel through the network
- Adjust simulation speed and packet types
- Monitor active packet transmissions

### 4. Packet Analyzer
- Filter and search through captured packets
- View detailed packet analysis and statistics
- Inspect individual packet layers and headers
- Export packet data for further analysis

## 🔬 Educational Use Cases

### For Students
- **Learn OSI Model**: Understand how data flows through network layers
- **Protocol Understanding**: Compare TCP vs UDP characteristics
- **Network Troubleshooting**: Analyze packet headers and identify issues
- **Hands-on Learning**: Create and send real packets to localhost

### For Instructors
- **Interactive Demonstrations**: Show packet flow in real-time
- **Custom Exercises**: Create specific networking scenarios
- **Student Progress Tracking**: Monitor packet generation and analysis
- **Visual Learning**: Make abstract networking concepts tangible

## 🌐 Supported Protocols

- **TCP** (Transmission Control Protocol)
- **UDP** (User Datagram Protocol)
- **ICMP** (Internet Control Message Protocol)
- **HTTP** (Hypertext Transfer Protocol)
- **DNS** (Domain Name System)
- **FTP** (File Transfer Protocol)
- **SSH** (Secure Shell)
- **SMTP** (Simple Mail Transfer Protocol)

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
PORT=5000
NODE_ENV=development
```

### Custom Network Topology
Modify the network topology in `server.js`:

```javascript
const topology = {
  nodes: [
    { id: 'localhost', type: 'host', position: { x: 200, y: 300 }, ip: '127.0.0.1' },
    // Add more nodes...
  ],
  links: [
    { from: 'localhost', to: 'router', bandwidth: '1000 Mbps' },
    // Add more links...
  ]
};
```

## 🚀 Advanced Features

### Packet Capture
- Real-time packet monitoring
- Protocol-specific filtering
- Export capabilities for analysis

### Network Simulation
- Custom network topologies
- Bandwidth simulation
- Latency and packet loss modeling

### Educational Tools
- Interactive quizzes
- Guided tutorials
- Progress tracking

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**:
   ```bash
   # Kill process on port 5000
   lsof -ti:5000 | xargs kill -9
   ```

2. **Socket connection failed**:
   - Ensure backend server is running on port 5000
   - Check firewall settings
   - Verify WebSocket support in browser

3. **Build errors**:
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules client/node_modules
   npm run install-all
   ```

### Debug Mode
Enable debug logging by setting:
```bash
DEBUG=socket.io:* npm run dev
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Material-UI for the beautiful component library
- Socket.IO for real-time communication
- React community for excellent documentation
- Networking education community for inspiration

## 📞 Support

For questions, issues, or feature requests:
- Create an issue in the repository
- Contact the development team
- Check the documentation wiki

---

**Happy Learning! 🎓📡**

*Built with ❤️ for networking education*