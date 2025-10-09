const io = require('socket.io-client');

// Demo script to showcase the Network Packet Visualizer
console.log('🎯 Network Packet Visualizer Demo');
console.log('================================');

const socket = io('http://localhost:5000');

socket.on('connect', () => {
  console.log('✅ Connected to server');
  
  // Demo 1: Generate different packet types
  console.log('\n📦 Demo 1: Generating different packet types...');
  
  const packetTypes = [
    { type: 'tcp', description: 'TCP HTTP Request' },
    { type: 'udp', description: 'UDP DNS Query' },
    { type: 'icmp', description: 'ICMP Ping Request' }
  ];
  
  let packetCount = 0;
  const generateNextPacket = () => {
    if (packetCount < packetTypes.length) {
      const packetType = packetTypes[packetCount];
      console.log(`   Generating ${packetType.description}...`);
      
      const packetData = {
        type: packetType.type,
        srcMac: '00:00:00:00:00:01',
        destMac: '00:00:00:00:00:02',
        srcIP: '192.168.1.10',
        destIP: '192.168.1.20',
        srcPort: 8080 + packetCount,
        destPort: 80,
        payload: `Demo ${packetType.description} - ${new Date().toISOString()}`
      };
      
      socket.emit('generate-packet', packetData);
      packetCount++;
      
      setTimeout(generateNextPacket, 2000);
    } else {
      console.log('\n✅ Demo completed! Check the web interface at http://localhost:3000');
      console.log('   - Dashboard: View generated packets and statistics');
      console.log('   - Packet Builder: Create custom packets');
      console.log('   - Network Topology: Visualize packet flow');
      console.log('   - Packet Analyzer: Inspect packet details');
      process.exit(0);
    }
  };
  
  generateNextPacket();
});

socket.on('packet-generated', (packet) => {
  console.log(`   ✅ Generated ${packet.type.toUpperCase()} packet (${packet.totalSize} bytes)`);
});

socket.on('error', (error) => {
  console.error('❌ Error:', error.message);
});

socket.on('disconnect', () => {
  console.log('❌ Disconnected from server');
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n👋 Demo stopped');
  socket.disconnect();
  process.exit(0);
});

console.log('🔄 Waiting for server connection...');
console.log('   Make sure the server is running: npm run server');