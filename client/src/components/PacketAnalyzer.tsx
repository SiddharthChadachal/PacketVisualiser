import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider
} from '@mui/material';
import { motion } from 'framer-motion';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import io, { Socket } from 'socket.io-client';

interface PacketData {
  id: string;
  timestamp: number;
  type: string;
  layers: any;
  totalSize: number;
  status: string;
  sourceIP?: string;
  destinationIP?: string;
  sourcePort?: number;
  destinationPort?: number;
  protocol?: string;
}

interface AnalysisResult {
  totalPackets: number;
  bytesTransferred: number;
  protocolDistribution: { [key: string]: number };
  topSourceIPs: { ip: string; count: number }[];
  topDestPorts: { port: number; count: number }[];
  averagePacketSize: number;
  timeRange: { start: number; end: number };
}

const PacketAnalyzer: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [packets, setPackets] = useState<PacketData[]>([]);
  const [filteredPackets, setFilteredPackets] = useState<PacketData[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [selectedPacket, setSelectedPacket] = useState<PacketData | null>(null);
  const [filters, setFilters] = useState({
    protocol: 'all',
    sourceIP: '',
    destinationIP: '',
    port: '',
    timeRange: 'all'
  });

  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('packet-generated', (packet: PacketData) => {
      setPackets(prev => [packet, ...prev]);
    });

    newSocket.on('packet-sent', (packet: PacketData) => {
      setPackets(prev => [packet, ...prev]);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    applyFilters();
  }, [packets, filters]);

  useEffect(() => {
    if (filteredPackets.length > 0) {
      performAnalysis();
    }
  }, [filteredPackets]);

  const applyFilters = () => {
    let filtered = [...packets];

    if (filters.protocol !== 'all') {
      filtered = filtered.filter(p => p.type === filters.protocol);
    }

    if (filters.sourceIP) {
      filtered = filtered.filter(p => 
        p.layers?.ip?.sourceIP?.includes(filters.sourceIP) ||
        p.sourceIP?.includes(filters.sourceIP)
      );
    }

    if (filters.destinationIP) {
      filtered = filtered.filter(p => 
        p.layers?.ip?.destinationIP?.includes(filters.destinationIP) ||
        p.destinationIP?.includes(filters.destinationIP)
      );
    }

    if (filters.port) {
      const port = parseInt(filters.port);
      filtered = filtered.filter(p => 
        p.layers?.tcp?.sourcePort === port ||
        p.layers?.tcp?.destinationPort === port ||
        p.layers?.udp?.sourcePort === port ||
        p.layers?.udp?.destinationPort === port ||
        p.sourcePort === port ||
        p.destinationPort === port
      );
    }

    setFilteredPackets(filtered);
  };

  const performAnalysis = () => {
    if (filteredPackets.length === 0) {
      setAnalysis(null);
      return;
    }

    const protocolDistribution: { [key: string]: number } = {};
    const sourceIPCount: { [key: string]: number } = {};
    const destPortCount: { [key: number]: number } = {};
    let totalBytes = 0;
    let minTime = Infinity;
    let maxTime = -Infinity;

    filteredPackets.forEach(packet => {
      // Protocol distribution
      protocolDistribution[packet.type] = (protocolDistribution[packet.type] || 0) + 1;

      // Source IPs
      const sourceIP = packet.layers?.ip?.sourceIP || packet.sourceIP || 'Unknown';
      sourceIPCount[sourceIP] = (sourceIPCount[sourceIP] || 0) + 1;

      // Destination ports
      const destPort = packet.layers?.tcp?.destinationPort || 
                      packet.layers?.udp?.destinationPort || 
                      packet.destinationPort || 0;
      if (destPort > 0) {
        destPortCount[destPort] = (destPortCount[destPort] || 0) + 1;
      }

      // Total bytes
      totalBytes += packet.totalSize;

      // Time range
      minTime = Math.min(minTime, packet.timestamp);
      maxTime = Math.max(maxTime, packet.timestamp);
    });

    const topSourceIPs = Object.entries(sourceIPCount)
      .map(([ip, count]) => ({ ip, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topDestPorts = Object.entries(destPortCount)
      .map(([port, count]) => ({ port: parseInt(port), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    setAnalysis({
      totalPackets: filteredPackets.length,
      bytesTransferred: totalBytes,
      protocolDistribution,
      topSourceIPs,
      topDestPorts,
      averagePacketSize: totalBytes / filteredPackets.length,
      timeRange: { start: minTime, end: maxTime }
    });
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getProtocolColor = (protocol: string) => {
    const colors: { [key: string]: string } = {
      tcp: '#4caf50',
      udp: '#ff9800',
      icmp: '#f44336',
      http: '#2196f3',
      https: '#4caf50',
      dns: '#9c27b0'
    };
    return colors[protocol] || '#666';
  };

  const renderHexView = (data: any) => {
    const hexString = JSON.stringify(data, null, 2);
    return (
      <Box sx={{ 
        fontFamily: 'Roboto Mono, monospace', 
        fontSize: '0.8em',
        background: '#000',
        padding: 2,
        borderRadius: 1,
        overflow: 'auto',
        maxHeight: 300
      }}>
        <pre style={{ margin: 0, color: '#00bcd4' }}>{hexString}</pre>
      </Box>
    );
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
          Packet Analyzer & Inspector
        </Typography>

        <Grid container spacing={3}>
          {/* Filters */}
          <Grid item xs={12}>
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Filter Packets
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={2}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Protocol</InputLabel>
                      <Select
                        value={filters.protocol}
                        onChange={(e) => setFilters(prev => ({ ...prev, protocol: e.target.value }))}
                        label="Protocol"
                      >
                        <MenuItem value="all">All Protocols</MenuItem>
                        <MenuItem value="tcp">TCP</MenuItem>
                        <MenuItem value="udp">UDP</MenuItem>
                        <MenuItem value="icmp">ICMP</MenuItem>
                        <MenuItem value="http">HTTP</MenuItem>
                        <MenuItem value="dns">DNS</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Source IP"
                      value={filters.sourceIP}
                      onChange={(e) => setFilters(prev => ({ ...prev, sourceIP: e.target.value }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Destination IP"
                      value={filters.destinationIP}
                      onChange={(e) => setFilters(prev => ({ ...prev, destinationIP: e.target.value }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Port"
                      type="number"
                      value={filters.port}
                      onChange={(e) => setFilters(prev => ({ ...prev, port: e.target.value }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={2}>
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={() => setFilters({
                        protocol: 'all',
                        sourceIP: '',
                        destinationIP: '',
                        port: '',
                        timeRange: 'all'
                      })}
                      sx={{ height: '40px' }}
                    >
                      Clear Filters
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Analysis Summary */}
          {analysis && (
            <Grid item xs={12} md={6}>
              <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Analysis Summary
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Box textAlign="center">
                        <Typography variant="h4" color="primary">
                          {analysis.totalPackets}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Total Packets
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box textAlign="center">
                        <Typography variant="h4" color="secondary">
                          {formatBytes(analysis.bytesTransferred)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Data Transferred
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Average Packet Size: {formatBytes(analysis.averagePacketSize)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Time Range: {formatTimestamp(analysis.timeRange.start)} - {formatTimestamp(analysis.timeRange.end)}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Protocol Distribution */}
          {analysis && (
            <Grid item xs={12} md={6}>
              <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Protocol Distribution
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={1}>
                    {Object.entries(analysis.protocolDistribution).map(([protocol, count]) => (
                      <Chip
                        key={protocol}
                        label={`${protocol.toUpperCase()}: ${count}`}
                        sx={{
                          backgroundColor: getProtocolColor(protocol),
                          color: 'white',
                          fontWeight: 'bold'
                        }}
                      />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Packet List */}
          <Grid item xs={12} md={8}>
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Captured Packets ({filteredPackets.length})
                </Typography>
                <TableContainer component={Paper} sx={{ background: 'rgba(0,0,0,0.3)', maxHeight: 400 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Time</TableCell>
                        <TableCell>Protocol</TableCell>
                        <TableCell>Source</TableCell>
                        <TableCell>Destination</TableCell>
                        <TableCell>Size</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredPackets.map((packet) => (
                        <TableRow
                          key={packet.id}
                          hover
                          onClick={() => setSelectedPacket(packet)}
                          sx={{ cursor: 'pointer' }}
                        >
                          <TableCell>
                            <Typography variant="caption">
                              {formatTimestamp(packet.timestamp)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={packet.type.toUpperCase()}
                              size="small"
                              sx={{
                                backgroundColor: getProtocolColor(packet.type),
                                color: 'white'
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            {packet.layers?.ip?.sourceIP || packet.sourceIP || 'N/A'}
                          </TableCell>
                          <TableCell>
                            {packet.layers?.ip?.destinationIP || packet.destinationIP || 'N/A'}
                          </TableCell>
                          <TableCell>{formatBytes(packet.totalSize)}</TableCell>
                          <TableCell>
                            <Chip
                              label={packet.status}
                              size="small"
                              color={packet.status === 'delivered' ? 'success' : 'default'}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Packet Details */}
          <Grid item xs={12} md={4}>
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Packet Details
                </Typography>
                {selectedPacket ? (
                  <Box>
                    <Typography variant="body2" gutterBottom>
                      <strong>ID:</strong> {selectedPacket.id}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Timestamp:</strong> {formatTimestamp(selectedPacket.timestamp)}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Type:</strong> {selectedPacket.type.toUpperCase()}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Size:</strong> {formatBytes(selectedPacket.totalSize)}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Status:</strong> {selectedPacket.status}
                    </Typography>
                    
                    <Divider sx={{ my: 2 }} />
                    
                    <Typography variant="subtitle2" gutterBottom>
                      Layer Details
                    </Typography>
                    {Object.entries(selectedPacket.layers).map(([layerName, layer]) => (
                      <Accordion key={layerName} sx={{ mb: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Typography variant="body2" sx={{ textTransform: 'uppercase' }}>
                            {layerName} ({layer.size} bytes)
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                          {renderHexView(layer)}
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Select a packet to view details
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </motion.div>
    </Container>
  );
};

export default PacketAnalyzer;