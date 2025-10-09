import { useState } from 'react'

export default function PacketSender({ packet, setSentPacket, setResponse }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [status, setStatus] = useState(null)

  const sendPacket = async () => {
    setLoading(true)
    setError(null)
    setStatus(null)
    setSentPacket(null)
    setResponse(null)

    try {
      // Construct the URL
      const url = `http://${packet.destIP}:${packet.destPort}${packet.path}`
      
      // Prepare headers
      const headers = {}
      packet.headers.split('\n').forEach(line => {
        const [key, ...valueParts] = line.split(':')
        if (key && valueParts.length > 0) {
          headers[key.trim()] = valueParts.join(':').trim()
        }
      })

      // Prepare request options
      const options = {
        method: packet.method || 'GET',
        headers: headers,
      }

      // Add body if payload exists
      if (packet.payload && packet.method !== 'GET' && packet.method !== 'HEAD') {
        options.body = packet.payload
      }

      // Record send time
      const startTime = performance.now()
      setSentPacket({
        timestamp: new Date().toISOString(),
        url,
        method: packet.method,
        headers,
        payload: packet.payload,
      })

      // Send the request
      const response = await fetch(url, options)
      const endTime = performance.now()
      const roundTripTime = (endTime - startTime).toFixed(2)

      // Parse response
      const contentType = response.headers.get('content-type')
      let responseData
      
      if (contentType && contentType.includes('application/json')) {
        responseData = await response.json()
      } else {
        responseData = await response.text()
      }

      setStatus({
        code: response.status,
        text: response.statusText,
        rtt: roundTripTime,
        success: response.ok,
      })

      setResponse({
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        data: responseData,
        roundTripTime: `${roundTripTime} ms`,
      })

    } catch (err) {
      setError(err.message)
      setStatus({
        code: 0,
        text: 'Failed to send',
        success: false,
      })
    } finally {
      setLoading(false)
    }
  }

  const sendToExampleAPI = async () => {
    setLoading(true)
    setError(null)
    setStatus(null)
    
    try {
      const startTime = performance.now()
      const response = await fetch('https://jsonplaceholder.typicode.com/posts/1')
      const endTime = performance.now()
      const roundTripTime = (endTime - startTime).toFixed(2)
      
      const data = await response.json()
      
      setStatus({
        code: response.status,
        text: response.statusText,
        rtt: roundTripTime,
        success: response.ok,
      })

      setResponse({
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        data: data,
        roundTripTime: `${roundTripTime} ms`,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        🚀 Send Packet
      </h2>

      <div className="space-y-4">
        {/* Send to Localhost */}
        <div>
          <button
            onClick={sendPacket}
            disabled={loading}
            className={`w-full py-3 px-6 rounded-lg font-semibold text-white transition-all transform hover:scale-105 ${
              loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                Sending...
              </span>
            ) : (
              '📤 Send to Configured Destination'
            )}
          </button>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Note: CORS and local server must be running for this to work
          </p>
        </div>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">OR</span>
          </div>
        </div>

        {/* Send to Example API */}
        <button
          onClick={sendToExampleAPI}
          disabled={loading}
          className={`w-full py-3 px-6 rounded-lg font-semibold transition-all ${
            loading
              ? 'bg-gray-400 text-white cursor-not-allowed'
              : 'bg-green-500 text-white hover:bg-green-600 shadow-md'
          }`}
        >
          🌐 Try with Example API (JSONPlaceholder)
        </button>

        {/* Status Display */}
        {status && (
          <div className={`mt-4 p-4 rounded-lg ${
            status.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <span className={`font-semibold ${status.success ? 'text-green-800' : 'text-red-800'}`}>
                  {status.success ? '✅ Success' : '❌ Failed'}
                </span>
                <p className="text-sm text-gray-600 mt-1">
                  Status: {status.code} {status.text}
                </p>
              </div>
              {status.rtt && (
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">{status.rtt}</div>
                  <div className="text-xs text-gray-500">ms</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800">
              <strong>Error:</strong> {error}
            </p>
            <p className="text-xs text-red-600 mt-2">
              💡 Tip: Make sure your local server is running and CORS is enabled, or try the Example API button.
            </p>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-800 mb-2">ℹ️ How it works</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Uses browser's Fetch API to send HTTP requests</li>
          <li>• Simulates packet creation and network communication</li>
          <li>• Shows response time and status codes</li>
          <li>• Great for learning HTTP protocol basics</li>
        </ul>
      </div>
    </div>
  )
}
