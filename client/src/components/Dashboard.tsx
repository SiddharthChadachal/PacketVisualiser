import React, { useState, useEffect } from 'react';
import { Container, Grid, Card, CardContent, Typography, Box, Chip, LinearProgress } from '@mui/material';
import { motion } from 'framer-motion';
import io, { Socket } from 'socket.io-client';

interface Packet {
  id: string;
  timestamp: number;
  type: string;
  layers: any;
  totalSize: number;
  status: string;
}

interface Protocol {
  name: string;
  port: number;
  description: string;
}

const Dashboard: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [recentPackets, setRecentPackets] = useState<Packet[]>([]);
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [stats, setStats] = useState({
    totalPackets: 0,
    bytesTransferred: 0,
    activeConnections: 0,
  });

  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to server');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from server');
    });

    newSocket.on('packet-generated', (packet: Packet) => {
      setRecentPackets(prev => [packet, ...prev.slice(0, 9)]);
      setStats(prev => ({
        ...prev,
        totalPackets: prev.totalPackets + 1,
        bytesTransferred: prev.bytesTransferred + packet.totalSize,
      }));
    });

    // Fetch protocols
    fetch('http://localhost:5000/api/protocols')
      .then(res => res.json())
      .then(data => setProtocols(data))
      .catch(err => console.error('Failed to fetch protocols:', err));

    return () => {
      newSocket.close();
    };
  }, []);

  const generateTestPacket = (type: string) => {
    if (socket) {
      const packetData = {
        type,
        srcMac: '00:00:00:00:00:01',
        destMac: '00:00:00:00:00:02',
        srcIP: '192.168.1.10',
        destIP: '192.168.1.20',
        srcPort: 8080,
        destPort: 80,
        payload: 'Hello, Network!',
      };
      socket.emit('generate-packet', packetData);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'generated': return '#4caf50';
      case 'in-transit': return '#ff9800';
      case 'delivered': return '#4caf50';
      case 'error': return '#f44336';
      default: return '#666';
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Typography variant="h3" gutterBottom sx={{ 
          textAlign: 'center', 
          mb: 4,
          background: 'linear-gradient(45deg, #00bcd4, #ff4081)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontFamily: 'Roboto Mono, monospace'
        }}>
          Network Packet Visualization Dashboard
        </Typography>

        {/* Connection Status */}
        <Card sx={{ mb: 4, background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="h6">
                Server Connection Status
              </Typography>
              <Box display="flex" alignItems="center">
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    backgroundColor: isConnected ? '#4caf50' : '#f44336',
                    mr: 1,
                    animation: isConnected ? 'pulse 2s infinite' : 'none',
                  }}
                />
                <Typography variant="body2">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>

        <Grid container spacing={3}>
          {/* Statistics Cards */}
          <Grid item xs={12} md={4}>
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card sx={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)', border: '1px solid #00bcd4' }}>
                <CardContent>
                  <Typography variant="h4" color="primary" gutterBottom>
                    {stats.totalPackets}
                  </Typography>
                  <Typography variant="h6" gutterBottom>
                    Total Packets
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Generated and analyzed
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>

          <Grid item xs={12} md={4}>
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card sx={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)', border: '1px solid #ff4081' }}>
                <CardContent>
                  <Typography variant="h4" color="secondary" gutterBottom>
                    {(stats.bytesTransferred / 1024).toFixed(2)} KB
                  </Typography>
                  <Typography variant="h6" gutterBottom>
                    Data Transferred
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total bytes processed
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>

          <Grid item xs={12} md={4}>
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card sx={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)', border: '1px solid #4caf50' }}>
                <CardContent>
                  <Typography variant="h4" sx={{ color: '#4caf50' }} gutterBottom>
                    {stats.activeConnections}
                  </Typography>
                  <Typography variant="h6" gutterBottom>
                    Active Connections
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Current network sessions
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>

          {/* Quick Actions */}
          <Grid item xs={12} md={6}>
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Packet Generation
                </Typography>
                <Box display="flex" gap={2} flexWrap="wrap" mt={2}>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary"
                    onClick={() => generateTestPacket('tcp')}
                  >
                    Generate TCP Packet
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary"
                    onClick={() => generateTestPacket('udp')}
                  >
                    Generate UDP Packet
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary"
                    onClick={() => generateTestPacket('icmp')}
                  >
                    Generate ICMP Packet
                  </motion.button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Packets */}
          <Grid item xs={12} md={6}>
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Packets
                </Typography>
                <Box maxHeight={300} overflow="auto">
                  {recentPackets.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No packets generated yet. Try creating some packets!
                    </Typography>
                  ) : (
                    recentPackets.map((packet) => (
                      <motion.div
                        key={packet.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="packet-item"
                      >
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {packet.type.toUpperCase()} Packet
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(packet.timestamp).toLocaleTimeString()}
                            </Typography>
                          </Box>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Chip
                              label={packet.status}
                              size="small"
                              sx={{
                                backgroundColor: getStatusColor(packet.status),
                                color: 'white',
                                fontSize: '0.7em',
                              }}
                            />
                            <Typography variant="caption">
                              {packet.totalSize} bytes
                            </Typography>
                          </Box>
                        </Box>
                      </motion.div>
                    ))
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Supported Protocols */}
          <Grid item xs={12}>
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Supported Network Protocols
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1} mt={2}>
                  {protocols.map((protocol) => (
                    <Chip
                      key={protocol.name}
                      label={`${protocol.name} (${protocol.port})`}
                      variant="outlined"
                      sx={{
                        borderColor: '#00bcd4',
                        color: '#00bcd4',
                        '&:hover': {
                          backgroundColor: 'rgba(0, 188, 212, 0.1)',
                        },
                      }}
                    />
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </motion.div>
    </Container>
  );
};

export default Dashboard;