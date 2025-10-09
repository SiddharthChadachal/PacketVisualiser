import React, { useState, useEffect, useRef } from 'react';
import { 
  Container, 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Button, 
  Grid,
  Chip,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import io, { Socket } from 'socket.io-client';

interface NetworkNode {
  id: string;
  type: 'host' | 'router' | 'server';
  position: { x: number; y: number };
  ip: string;
  mac: string;
}

interface NetworkLink {
  from: string;
  to: string;
  bandwidth: string;
}

interface NetworkTopology {
  nodes: NetworkNode[];
  links: NetworkLink[];
}

interface Packet {
  id: string;
  type: string;
  from: string;
  to: string;
  status: 'sending' | 'in-transit' | 'delivered' | 'error';
  progress: number;
  timestamp: number;
}

const NetworkTopology: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [topology, setTopology] = useState<NetworkTopology | null>(null);
  const [packets, setPackets] = useState<Packet[]>([]);
  const [selectedPacketType, setSelectedPacketType] = useState('tcp');
  const [simulationSpeed, setSimulationSpeed] = useState(1);
  const [isSimulating, setIsSimulating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('topology-data', (data: NetworkTopology) => {
      setTopology(data);
    });

    newSocket.on('packet-sent', (packet: Packet) => {
      setPackets(prev => [...prev, packet]);
    });

    newSocket.on('packet-update', (packet: Packet) => {
      setPackets(prev => prev.map(p => p.id === packet.id ? packet : p));
    });

    newSocket.emit('get-topology');

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    if (topology && canvasRef.current) {
      drawTopology();
    }
  }, [topology, packets]);

  const drawTopology = () => {
    const canvas = canvasRef.current;
    if (!canvas || !topology) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw links
    topology.links.forEach(link => {
      const fromNode = topology.nodes.find(n => n.id === link.from);
      const toNode = topology.nodes.find(n => n.id === link.to);
      
      if (fromNode && toNode) {
        ctx.beginPath();
        ctx.moveTo(fromNode.position.x, fromNode.position.y);
        ctx.lineTo(toNode.position.x, toNode.position.y);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Draw bandwidth label
        const midX = (fromNode.position.x + toNode.position.x) / 2;
        const midY = (fromNode.position.y + toNode.position.y) / 2;
        ctx.fillStyle = '#666';
        ctx.font = '12px Roboto Mono';
        ctx.textAlign = 'center';
        ctx.fillText(link.bandwidth, midX, midY - 10);
      }
    });

    // Draw nodes
    topology.nodes.forEach(node => {
      const colors = {
        host: '#4caf50',
        router: '#ff9800',
        server: '#2196f3'
      };

      ctx.beginPath();
      ctx.arc(node.position.x, node.position.y, 30, 0, 2 * Math.PI);
      ctx.fillStyle = colors[node.type];
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw node label
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px Roboto Mono';
      ctx.textAlign = 'center';
      ctx.fillText(node.type.toUpperCase(), node.position.x, node.position.y - 40);
      
      // Draw IP address
      ctx.font = '10px Roboto Mono';
      ctx.fillText(node.ip, node.position.x, node.position.y + 45);
    });

    // Draw packets
    packets.forEach(packet => {
      if (packet.status === 'in-transit' || packet.status === 'sending') {
        const fromNode = topology.nodes.find(n => n.id === packet.from);
        const toNode = topology.nodes.find(n => n.id === packet.to);
        
        if (fromNode && toNode) {
          const progress = packet.progress / 100;
          const x = fromNode.position.x + (toNode.position.x - fromNode.position.x) * progress;
          const y = fromNode.position.y + (toNode.position.y - fromNode.position.y) * progress;

          ctx.beginPath();
          ctx.arc(x, y, 8, 0, 2 * Math.PI);
          ctx.fillStyle = packet.status === 'sending' ? '#ff4081' : '#00bcd4';
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Draw packet type
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 8px Roboto Mono';
          ctx.textAlign = 'center';
          ctx.fillText(packet.type.toUpperCase(), x, y - 15);
        }
      }
    });
  };

  const sendPacket = () => {
    if (socket && topology && !isSimulating) {
      const packet: Packet = {
        id: `pkt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: selectedPacketType,
        from: 'localhost',
        to: 'server',
        status: 'sending',
        progress: 0,
        timestamp: Date.now()
      };

      setPackets(prev => [...prev, packet]);
      setIsSimulating(true);

      // Simulate packet progress
      const interval = setInterval(() => {
        setPackets(prev => prev.map(p => {
          if (p.id === packet.id) {
            const newProgress = Math.min(p.progress + simulationSpeed * 10, 100);
            const newStatus = newProgress >= 100 ? 'delivered' : 'in-transit';
            
            if (newProgress >= 100) {
              setIsSimulating(false);
              clearInterval(interval);
            }
            
            return { ...p, progress: newProgress, status: newStatus };
          }
          return p;
        }));
      }, 100);

      socket.emit('send-packet', {
        simulationId: 'main',
        packet: packet
      });
    }
  };

  const clearPackets = () => {
    setPackets([]);
    setIsSimulating(false);
  };

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'host': return '💻';
      case 'router': return '🔀';
      case 'server': return '🖥️';
      default: return '❓';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sending': return '#ff4081';
      case 'in-transit': return '#00bcd4';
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
          Network Topology Visualization
        </Typography>

        <Grid container spacing={3}>
          {/* Network Canvas */}
          <Grid item xs={12} md={8}>
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
              <CardContent>
                <Typography variant="h5" gutterBottom>
                  Interactive Network Topology
                </Typography>
                <Box
                  sx={{
                    width: '100%',
                    height: 500,
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)',
                    borderRadius: 2,
                    position: 'relative',
                    overflow: 'hidden',
                    border: '2px solid #333'
                  }}
                >
                  <canvas
                    ref={canvasRef}
                    style={{
                      width: '100%',
                      height: '100%',
                      cursor: 'crosshair'
                    }}
                  />
                  
                  {/* Legend */}
                  <Box sx={{ position: 'absolute', top: 10, left: 10, background: 'rgba(0,0,0,0.7)', p: 2, borderRadius: 1 }}>
                    <Typography variant="caption" color="white" display="block">
                      💻 Host &nbsp;&nbsp; 🔀 Router &nbsp;&nbsp; 🖥️ Server
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Controls */}
          <Grid item xs={12} md={4}>
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333', mb: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Simulation Controls
                </Typography>
                
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Packet Type</InputLabel>
                  <Select
                    value={selectedPacketType}
                    onChange={(e) => setSelectedPacketType(e.target.value)}
                    label="Packet Type"
                  >
                    <MenuItem value="tcp">TCP</MenuItem>
                    <MenuItem value="udp">UDP</MenuItem>
                    <MenuItem value="icmp">ICMP</MenuItem>
                    <MenuItem value="http">HTTP</MenuItem>
                    <MenuItem value="dns">DNS</MenuItem>
                  </Select>
                </FormControl>

                <Typography gutterBottom>
                  Simulation Speed: {simulationSpeed}x
                </Typography>
                <Slider
                  value={simulationSpeed}
                  onChange={(_, value) => setSimulationSpeed(value as number)}
                  min={0.5}
                  max={5}
                  step={0.5}
                  sx={{ mb: 2 }}
                />

                <Box display="flex" gap={1} flexDirection="column">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={sendPacket}
                      disabled={isSimulating}
                      sx={{
                        background: 'linear-gradient(45deg, #00bcd4, #0097a7)',
                        mb: 1
                      }}
                    >
                      {isSimulating ? 'Sending...' : 'Send Packet'}
                    </Button>
                  </motion.div>
                  
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={clearPackets}
                    sx={{ borderColor: '#ff4081', color: '#ff4081' }}
                  >
                    Clear Packets
                  </Button>
                </Box>
              </CardContent>
            </Card>

            {/* Network Nodes Info */}
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333', mb: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Network Nodes
                </Typography>
                {topology?.nodes.map((node) => (
                  <Box key={node.id} sx={{ mb: 1, p: 1, background: 'rgba(0,0,0,0.3)', borderRadius: 1 }}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="h6">{getNodeIcon(node.type)}</Typography>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {node.id.toUpperCase()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {node.ip} • {node.mac}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </CardContent>
            </Card>

            {/* Active Packets */}
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Active Packets ({packets.length})
                </Typography>
                <Box maxHeight={200} overflow="auto">
                  <AnimatePresence>
                    {packets.map((packet) => (
                      <motion.div
                        key={packet.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        style={{ marginBottom: '8px' }}
                      >
                        <Box sx={{ p: 1, background: 'rgba(0,0,0,0.3)', borderRadius: 1 }}>
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="caption" fontWeight="bold">
                              {packet.type.toUpperCase()}
                            </Typography>
                            <Chip
                              label={packet.status}
                              size="small"
                              sx={{
                                backgroundColor: getStatusColor(packet.status),
                                color: 'white',
                                fontSize: '0.7em'
                              }}
                            />
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {packet.from} → {packet.to}
                          </Typography>
                          <Box sx={{ mt: 0.5 }}>
                            <Box
                              sx={{
                                width: '100%',
                                height: 4,
                                backgroundColor: 'rgba(255,255,255,0.2)',
                                borderRadius: 2,
                                overflow: 'hidden'
                              }}
                            >
                              <Box
                                sx={{
                                  width: `${packet.progress}%`,
                                  height: '100%',
                                  backgroundColor: getStatusColor(packet.status),
                                  transition: 'width 0.3s ease'
                                }}
                              />
                            </Box>
                          </Box>
                        </Box>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </motion.div>
    </Container>
  );
};

export default NetworkTopology;