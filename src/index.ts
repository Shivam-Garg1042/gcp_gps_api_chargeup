import express, { Request, Response } from 'express';
import cors from 'cors';
import { Bigtable } from '@google-cloud/bigtable';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const app = express();
const port = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Bigtable client with service account credentials
const projectId = process.env.PROJECT_ID;
const instanceName = process.env.BIGTABLE_INSTANCE;
const tableName = process.env.BIGTABLE_TABLE;
const keyFilename = process.env.KEY_FILENAME;

if (!projectId || !instanceName || !tableName || !keyFilename) {
  throw new Error('Missing required environment variables: PROJECT_ID, BIGTABLE_INSTANCE, BIGTABLE_TABLE, KEY_FILENAME');
}

const bigtable = new Bigtable({
  projectId,
  keyFilename: path.join(__dirname, '..', keyFilename)
});

const instance = bigtable.instance(instanceName);
const table = instance.table(tableName);

interface VehicleData {
  lat?: number;
  lng?: number;
  speed?: number;
  odometer?: number;
}

// API endpoint to query vehicle data
app.get('/api/vehicle-data', async (req: Request, res: Response) => {
  try {
    const vehicleNumber = req.query.vehicle_number as string;

    if (!vehicleNumber) {
      return res.status(400).json({ error: 'Vehicle number is required' });
    }

    // Read the specific row by key (vehicle number)
    const [row] = await table.row(vehicleNumber).get();

    if (!row || !row.data) {
      return res.status(404).json({
        status: 'not_found',
        vehicle_number: vehicleNumber,
        count: 0,
        results: []
      });
    }

    // Get the column family (Data is expected)
    const columnFamily = row.data.Data || row.data.data || Object.values(row.data)[0];

    if (!columnFamily) {
      return res.status(404).json({
        status: 'not_found',
        vehicle_number: vehicleNumber,
        count: 0,
        results: []
      });
    }

    // Helper to parse latest cell value into number when possible
    const latestValue = (cf: any, key: string): number | string | null => {
      if (!cf || !cf[key] || !cf[key][0]) return null;
      const v = cf[key][0].value;
      const n = Number(v);
      return Number.isFinite(n) ? n : v;
    };

    // Prefer direct columns for lat/lng; fallback to payload JSON
    let lat = latestValue(columnFamily, 'lat');
    let lng = latestValue(columnFamily, 'lng');
    let speed = latestValue(columnFamily, 'speed');
    let odometer = latestValue(columnFamily, 'odometer');

    if ((lat === null || lng === null || speed === null || odometer === null) && columnFamily.payload && columnFamily.payload[0]) {
      try {
        const payload = JSON.parse(columnFamily.payload[0].value);
        if (lat === null && payload.lat !== undefined) lat = Number(payload.lat);
        if (lng === null && payload.lng !== undefined) lng = Number(payload.lng);
        if (speed === null && payload.speed !== undefined) speed = Number(payload.speed);
        if (odometer === null && payload.odometer !== undefined) odometer = Number(payload.odometer);
      } catch (e) {
        console.error('Failed to parse payload JSON:', e);
      }
    }

    const data: VehicleData = {};
    if (lat !== null) data.lat = typeof lat === 'number' ? lat : Number(lat);
    if (lng !== null) data.lng = typeof lng === 'number' ? lng : Number(lng);
    if (speed !== null) data.speed = typeof speed === 'number' ? speed : Number(speed);
    if (odometer !== null) data.odometer = typeof odometer === 'number' ? odometer : Number(odometer);

    return res.status(200).json({
      status: 'success',
      vehicle_number: vehicleNumber,
      count: 1,
      results: [data]
    });

  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      error: 'Error executing Bigtable query',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});


// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'healthy' });
});

// Start server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
