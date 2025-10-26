import React, { useState } from 'react';
import { Card, Input, Button, Row, Col, Typography, Space } from 'antd';

const { Title, Text } = Typography;

const GoogleMapsTest: React.FC = () => {
  const [testUrl, setTestUrl] = useState('https://www.google.com/maps/@35.6762,139.6503,15z');
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);

  // Function to extract coordinates from Google Maps URL
  const extractCoordinatesFromGoogleMaps = (url: string): { latitude: number; longitude: number } | null => {
    try {
      console.log('🗺️ Extracting coordinates from URL:', url);
      
      if (!url.includes('maps.google.com') && !url.includes('google.com/maps')) {
        console.log('❌ URL does not contain Google Maps domain');
        return null;
      }

      const urlObj = new URL(url);
      
      // Method 1: Check for @lat,lng,zoom format in URL (most common)
      const atMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (atMatch) {
        const coords = {
          latitude: parseFloat(atMatch[1]),
          longitude: parseFloat(atMatch[2])
        };
        console.log('✅ Found coordinates via @ format:', coords);
        return coords;
      }
      
      // Method 2: Check for ll parameter
      const ll = urlObj.searchParams.get('ll');
      if (ll) {
        const [lat, lng] = ll.split(',');
        if (lat && lng) {
          const coords = {
            latitude: parseFloat(lat),
            longitude: parseFloat(lng)
          };
          console.log('✅ Found coordinates via ll parameter:', coords);
          return coords;
        }
      }
      
      // Method 3: Check for center parameter
      const center = urlObj.searchParams.get('center');
      if (center) {
        const [lat, lng] = center.split(',');
        if (lat && lng) {
          const coords = {
            latitude: parseFloat(lat),
            longitude: parseFloat(lng)
          };
          console.log('✅ Found coordinates via center parameter:', coords);
          return coords;
        }
      }
      
      // Method 4: Check for query parameter with coordinates
      const query = urlObj.searchParams.get('q');
      if (query) {
        const coordMatch = query.match(/(-?\d+\.?\d*),(-?\d+\.?\d*)/);
        if (coordMatch) {
          const coords = {
            latitude: parseFloat(coordMatch[1]),
            longitude: parseFloat(coordMatch[2])
          };
          console.log('✅ Found coordinates via query parameter:', coords);
          return coords;
        }
      }
      
      console.log('❌ No coordinates found in URL');
      return null;
    } catch (error) {
      console.error('❌ Error extracting coordinates from Google Maps URL:', error);
      return null;
    }
  };

  const handleTest = () => {
    const coords = extractCoordinatesFromGoogleMaps(testUrl);
    setCoordinates(coords);
  };

  const sampleUrls = [
    'https://www.google.com/maps/@35.6762,139.6503,15z',
    'https://maps.google.com/maps?q=35.6762,139.6503',
    'https://www.google.com/maps/place/Tokyo+Station/@35.6812,139.7671,17z',
    'https://maps.google.com/maps?ll=35.6762,139.6503&z=15'
  ];

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>🗺️ Google Maps Test</Title>
      
      <Card title="Test Google Maps URL" style={{ marginBottom: 24 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text strong>Enter a Google Maps URL:</Text>
            <Input
              value={testUrl}
              onChange={(e) => setTestUrl(e.target.value)}
              placeholder="https://www.google.com/maps/@35.6762,139.6503,15z"
              style={{ marginTop: 8 }}
            />
          </div>
          
          <Button type="primary" onClick={handleTest}>
            Test URL
          </Button>
          
          {coordinates && (
            <div style={{ padding: 16, backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6 }}>
              <Text strong style={{ color: '#52c41a' }}>✅ Coordinates extracted successfully!</Text>
              <br />
              <Text>Latitude: {coordinates.latitude}</Text>
              <br />
              <Text>Longitude: {coordinates.longitude}</Text>
            </div>
          )}
          
          {coordinates === null && testUrl && (
            <div style={{ padding: 16, backgroundColor: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6 }}>
              <Text strong style={{ color: '#ff4d4f' }}>❌ Could not extract coordinates from URL</Text>
            </div>
          )}
        </Space>
      </Card>

      {coordinates && (
        <Row gutter={16}>
          <Col xs={24} lg={12}>
            <Card title="Interactive Map (iframe)" style={{ marginBottom: 16 }}>
              <iframe
                src={`https://maps.google.com/maps?q=${coordinates.latitude},${coordinates.longitude}&hl=en&z=15&output=embed`}
                width="100%"
                height="300"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Test Map"
                onError={(e) => {
                  console.error('❌ Iframe failed to load:', e);
                }}
                onLoad={() => {
                  console.log('✅ Iframe loaded successfully');
                }}
              />
            </Card>
          </Col>
          
          <Col xs={24} lg={12}>
            <Card title="Static Map Image" style={{ marginBottom: 16 }}>
              <img
                src={`https://maps.google.com/maps/api/staticmap?center=${coordinates.latitude},${coordinates.longitude}&zoom=15&size=400x300&markers=color:red%7C${coordinates.latitude},${coordinates.longitude}&format=png`}
                alt="Static Map"
                style={{ 
                  width: '100%', 
                  height: 'auto', 
                  borderRadius: 4,
                  border: '1px solid #ddd'
                }}
                onError={(e) => {
                  console.error('❌ Static map failed to load:', e);
                }}
              />
            </Card>
          </Col>
        </Row>
      )}

      <Card title="Sample URLs to Test">
        <Space direction="vertical" style={{ width: '100%' }}>
          {sampleUrls.map((url, index) => (
            <div key={index}>
              <Button 
                type="link" 
                onClick={() => {
                  setTestUrl(url);
                  const coords = extractCoordinatesFromGoogleMaps(url);
                  setCoordinates(coords);
                }}
                style={{ textAlign: 'left', padding: 0, height: 'auto' }}
              >
                <Text code style={{ fontSize: '12px' }}>{url}</Text>
              </Button>
            </div>
          ))}
        </Space>
      </Card>
    </div>
  );
};

export default GoogleMapsTest;
