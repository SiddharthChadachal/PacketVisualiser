const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Serve static files from React build
app.use(express.static(path.join(__dirname, 'client/build')));

// Store active packet simulations
const activeSimulations = new Map();

// Packet generation utilities
class PacketGenerator {
  static generateEthernetHeader(destMac, srcMac, protocol = 0x0800) {
    return {
      destination: destMac,
      source: srcMac,
      type: protocol,
      size: 14
    };
  }

  static generateIPHeader(srcIP, destIP, protocol = 6, ttl = 64) {
    return {
      version: 4,
      ihl: 5,
      tos: 0,
      length: 20,
      id: Math.floor(Math.random() * 65535),
      flags: 0,
      fragmentOffset: 0,
      ttl: ttl,
      protocol: protocol, // 6 = TCP, 17 = UDP
      checksum: 0,
      sourceIP: srcIP,
      destinationIP: destIP,
      size: 20
    };
  }

  static generateTCPHeader(srcPort, destPort, flags = 0x02) {
    return {
      sourcePort: srcPort,
      destinationPort: destPort,
      sequenceNumber: Math.floor(Math.random() * 4294967295),
      acknowledgmentNumber: 0,
      dataOffset: 5,
      flags: flags, // SYN, ACK, FIN, etc.
      windowSize: 65535,
      checksum: 0,
      urgentPointer: 0,
      size: 20
    };
  }

  static generateUDPHeader(srcPort, destPort, length = 8) {
    return {
      sourcePort: srcPort,
      destinationPort: destPort,
      length: length,
      checksum: 0,
      size: 8
    };
  }

  static generatePacket(type, data) {
    const timestamp = Date.now();
    const packetId = `pkt_${timestamp}_${Math.random().toString(36).substr(2, 9)}`;
    
    let packet = {
      id: packetId,
      timestamp: timestamp,
      type: type,
      layers: {},
      totalSize: 0,
      status: 'generated'
    };

    switch (type) {
      case 'tcp':
        packet.layers.ethernet = this.generateEthernetHeader(data.destMac, data.srcMac);
        packet.layers.ip = this.generateIPHeader(data.srcIP, data.destIP, 6);
        packet.layers.tcp = this.generateTCPHeader(data.srcPort, data.destPort, data.flags);
        packet.layers.application = {
          protocol: 'HTTP',
          data: data.payload || '',
          size: (data.payload || '').length
        };
        break;
      
      case 'udp':
        packet.layers.ethernet = this.generateEthernetHeader(data.destMac, data.srcMac);
        packet.layers.ip = this.generateIPHeader(data.srcIP, data.destIP, 17);
        packet.layers.udp = this.generateUDPHeader(data.srcPort, data.destPort);
        packet.layers.application = {
          protocol: 'DNS',
          data: data.payload || '',
          size: (data.payload || '').length
        };
        break;
      
      case 'icmp':
        packet.layers.ethernet = this.generateEthernetHeader(data.destMac, data.srcMac);
        packet.layers.ip = this.generateIPHeader(data.srcIP, data.destIP, 1);
        packet.layers.icmp = {
          type: data.icmpType || 8, // Echo Request
          code: 0,
          checksum: 0,
          identifier: Math.floor(Math.random() * 65535),
          sequenceNumber: Math.floor(Math.random() * 65535),
          size: 8
        };
        break;
    }

    // Calculate total size
    packet.totalSize = Object.values(packet.layers).reduce((sum, layer) => sum + (layer.size || 0), 0);
    
    return packet;
  }
}

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Generate a new packet
  socket.on('generate-packet', (data) => {
    try {
      const packet = PacketGenerator.generatePacket(data.type, data);
      socket.emit('packet-generated', packet);
    } catch (error) {
      socket.emit('error', { message: 'Failed to generate packet', error: error.message });
    }
  });

  // Start packet simulation
  socket.on('start-simulation', (data) => {
    const simulationId = `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const simulation = {
      id: simulationId,
      packets: [],
      network: data.network || {
        nodes: [
          { id: 'host1', type: 'host', position: { x: 100, y: 200 }, ip: '192.168.1.10' },
          { id: 'router1', type: 'router', position: { x: 300, y: 200 }, ip: '192.168.1.1' },
          { id: 'host2', type: 'host', position: { x: 500, y: 200 }, ip: '192.168.1.20' }
        ],
        links: [
          { from: 'host1', to: 'router1' },
          { from: 'router1', to: 'host2' }
        ]
      },
      status: 'running'
    };
    
    activeSimulations.set(simulationId, simulation);
    socket.join(simulationId);
    socket.emit('simulation-started', simulation);
  });

  // Send packet in simulation
  socket.on('send-packet', (data) => {
    const { simulationId, packet } = data;
    const simulation = activeSimulations.get(simulationId);
    
    if (simulation) {
      packet.status = 'in-transit';
      simulation.packets.push(packet);
      
      // Simulate packet journey
      setTimeout(() => {
        packet.status = 'delivered';
        io.to(simulationId).emit('packet-update', packet);
      }, 2000);
      
      io.to(simulationId).emit('packet-sent', packet);
    }
  });

  // Get network topology
  socket.on('get-topology', () => {
    const topology = {
      nodes: [
        { id: 'localhost', type: 'host', position: { x: 200, y: 300 }, ip: '127.0.0.1', mac: '00:00:00:00:00:01' },
        { id: 'router', type: 'router', position: { x: 400, y: 300 }, ip: '192.168.1.1', mac: '00:00:00:00:00:02' },
        { id: 'server', type: 'server', position: { x: 600, y: 300 }, ip: '192.168.1.100', mac: '00:00:00:00:00:03' }
      ],
      links: [
        { from: 'localhost', to: 'router', bandwidth: '1000 Mbps' },
        { from: 'router', to: 'server', bandwidth: '1000 Mbps' }
      ]
    };
    
    socket.emit('topology-data', topology);
  });

  // Disconnect handling
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.get('/api/protocols', (req, res) => {
  const protocols = [
    { name: 'TCP', port: 80, description: 'Transmission Control Protocol - Reliable connection-oriented' },
    { name: 'UDP', port: 53, description: 'User Datagram Protocol - Fast connectionless' },
    { name: 'HTTP', port: 80, description: 'Hypertext Transfer Protocol - Web communication' },
    { name: 'HTTPS', port: 443, description: 'HTTP Secure - Encrypted web communication' },
    { name: 'DNS', port: 53, description: 'Domain Name System - Name resolution' },
    { name: 'FTP', port: 21, description: 'File Transfer Protocol - File transfer' },
    { name: 'SSH', port: 22, description: 'Secure Shell - Secure remote access' },
    { name: 'SMTP', port: 25, description: 'Simple Mail Transfer Protocol - Email sending' }
  ];
  res.json(protocols);
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Network Packet Visualizer Server running on port ${PORT}`);
  console.log(`📡 WebSocket server ready for real-time communication`);
});