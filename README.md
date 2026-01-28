# GPS API

API for fetching real-time vehicle GPS data from Google Cloud Bigtable.

## Features

- Fetch vehicle GPS data (latitude, longitude, speed, odometer) by vehicle number
- Health check endpoint
- Built with Express.js and TypeScript
- Google Cloud Bigtable integration

## Prerequisites

- Node.js >= 18.0.0
- Google Cloud service account credentials
- Access to Bigtable instance: `can-gps-per-vehicle-real-time`

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file in the root directory:

```env
PORT=8080
PROJECT_ID=chargeup-prod-project
BIGTABLE_INSTANCE=can-gps-per-vehicle-real-time
BIGTABLE_TABLE=Gps
```

Ensure the service account key file `chargeup-prod-project-c68f794819bb.json` is in the root directory.

## Development

Run in development mode:
```bash
npm run dev
```

## Build

Compile TypeScript to JavaScript:
```bash
npm run build
```

## Production

Start the production server:
```bash
npm start
```

## API Endpoints

### Get Vehicle Data

**GET** `/api/vehicle-data?vehicle_number=<number>`

Fetch GPS data for a specific vehicle.

**Query Parameters:**
- `vehicle_number` (required): The vehicle number to query

**Response:**
```json
{
  "status": "success",
  "vehicle_number": "12345",
  "count": 1,
  "results": [
    {
      "lat": 12.9716,
      "lng": 77.5946,
      "speed": 45.5,
      "odometer": 123456.78
    }
  ]
}
```

### Health Check

**GET** `/health`

Check API server status.

**Response:**
```json
{
  "status": "healthy"
}
```

## Docker

Build and run with Docker:

```bash
docker build -t gps-api .
docker run -p 8080:8080 gps-api
```

## Project Structure

```
gps-api/
├── src/
│   └── index.ts          # Main API server
├── dist/                 # Compiled JavaScript (after build)
├── .env                  # Environment configuration
├── .env.example          # Example environment file
├── Dockerfile            # Docker configuration
├── package.json          # Dependencies and scripts
├── tsconfig.json         # TypeScript configuration
└── README.md             # Documentation
```

Compile TypeScript to JavaScript:
```bash
npm run build
```

## Production

Start the production server:
```bash
npm start
```

## API Endpoints

### Get Vehicle Data

```
GET /api/vehicle-data?vehicle_number={vehicle_number}
```

**Query Parameters:**
- `vehicle_number` (required): The vehicle number to query

**Response:**
```json
{
  "status": "success",
  "vehicle_number": "ABC123",
  "count": 1,
  "results": [
    {
      "lat": 40.7128,
      "lng": -74.0060,
      "speed": 55.5
    }
  ]
}
```

### Health Check

```
GET /health
```

**Response:**
```json
{
  "status": "healthy"
}
```

## Docker

Build the Docker image:
```bash
docker build -t gps-api .
```

Run the container:
```bash
docker run -p 8080:8080 -e GOOGLE_APPLICATION_CREDENTIALS=/app/key.json -v /path/to/key.json:/app/key.json gps-api
```

## Deployment

The project includes configuration files for Google Cloud Platform:
- `.gcloudignore` - Files to ignore during GCP deployment
- `Dockerfile` - Container configuration

Deploy to Google Cloud Run:
```bash
gcloud run deploy gps-api --source .
```

## Project Structure

```
gps-api/
├── src/
│   └── index.ts          # Main application file
├── dist/                 # Compiled JavaScript (generated)
├── .env.example          # Example environment variables
├── .gitignore           # Git ignore rules
├── .dockerignore        # Docker ignore rules
├── .gcloudignore        # GCloud ignore rules
├── Dockerfile           # Docker configuration
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
└── README.md            # This file
```

## Error Handling

The API returns appropriate HTTP status codes:
- `200` - Success
- `400` - Bad request (missing vehicle_number)
- `404` - Vehicle not found
- `500` - Server error

## License

ISC
