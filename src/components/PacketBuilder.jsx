import { useState } from 'react'

const protocolTemplates = {
  HTTP: {
    name: 'HTTP GET Request',
    destPort: '80',
    method: 'GET',
    path: '/',
    headers: 'User-Agent: PacketVisualizer/1.0\nHost: localhost',
  },
  HTTPS: {
    name: 'HTTPS POST Request',
    destPort: '443',
    method: 'POST',
    path: '/api/data',
    headers: 'User-Agent: PacketVisualizer/1.0\nHost: localhost\nContent-Type: application/json',
  },
  DNS: {
    name: 'DNS Query',
    destPort: '53',
    method: 'QUERY',
    path: 'www.example.com',
    headers: 'Query Type: A',
  },
  PING: {
    name: 'ICMP Ping',
    destPort: '',
    method: 'ECHO',
    path: '',
    headers: 'Type: 8 (Echo Request)',
  },
}

export default function PacketBuilder({ packet, setPacket }) {
  const updateField = (field, value) => {
    setPacket({ ...packet, [field]: value })
  }

  const loadTemplate = (protocol) => {
    const template = protocolTemplates[protocol]
    setPacket({
      ...packet,
      protocol,
      destPort: template.destPort,
      method: template.method,
      path: template.path,
      headers: template.headers,
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        🔧 Build Your Packet
      </h2>

      {/* Protocol Templates */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Quick Templates
        </label>
        <div className="grid grid-cols-2 gap-2">
          {Object.keys(protocolTemplates).map((proto) => (
            <button
              key={proto}
              onClick={() => loadTemplate(proto)}
              className={`px-4 py-2 rounded-md font-medium transition-all ${
                packet.protocol === proto
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {proto}
            </button>
          ))}
        </div>
      </div>

      {/* IP Addresses */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Source IP
          </label>
          <input
            type="text"
            value={packet.sourceIP}
            onChange={(e) => updateField('sourceIP', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="192.168.1.100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Destination IP
          </label>
          <input
            type="text"
            value={packet.destIP}
            onChange={(e) => updateField('destIP', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="127.0.0.1"
          />
        </div>
      </div>

      {/* Ports */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Source Port
          </label>
          <input
            type="text"
            value={packet.sourcePort}
            onChange={(e) => updateField('sourcePort', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="54321"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Destination Port
          </label>
          <input
            type="text"
            value={packet.destPort}
            onChange={(e) => updateField('destPort', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="80"
          />
        </div>
      </div>

      {/* Method/Type */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Method/Type
        </label>
        <input
          type="text"
          value={packet.method}
          onChange={(e) => updateField('method', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="GET"
        />
      </div>

      {/* Path/URL */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Path/URL
        </label>
        <input
          type="text"
          value={packet.path}
          onChange={(e) => updateField('path', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="/"
        />
      </div>

      {/* Headers */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Headers
        </label>
        <textarea
          value={packet.headers}
          onChange={(e) => updateField('headers', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
          placeholder="User-Agent: PacketVisualizer/1.0"
        />
      </div>

      {/* Payload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Payload (Optional)
        </label>
        <textarea
          value={packet.payload}
          onChange={(e) => updateField('payload', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
          placeholder='{"message": "Hello, World!"}'
        />
      </div>
    </div>
  )
}
