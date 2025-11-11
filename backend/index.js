import fs from 'fs/promises';
import path from 'path';

import cors from 'cors';
import csvtojson from 'csvtojson';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { RateLimiterMemory } from 'rate-limiter-flexible';

import BengalVendor from './model/bengalSchema.js';
import MaharashtraVendor from './model/maharashtraSchema.js';
import RajasthanVendor from './model/rajasthanSchema.js';

import errsole from './logger.js';
import formRoutes from './routes/queryRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';

// import configData1 from './test.json' with { type: 'json' };

// console.log(
//   'Config Data 1:',
//   configData1.map((item) => item.name)
// );

// import { NpmPackageJsonLint } from 'npm-package-json-lint';

// const result = new NpmPackageJsonLint({
//   packageJsonFilePath: './package.json',
//   patterns: ['**/*.js', '**/*.json'],
// }).lint();
// console.log(result);

const app = express();
const PORT = process.env.PORT || 3000;

// Allow CORS for specific origins
const allowedOrigins = [
  'https://kart-match.vercel.app',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://api.kartmatch.in',
  'https://api.kartmatch.in',
];

// Rate limiter setup
const rateLimiter = new RateLimiterMemory({
  points: 40, // Number of requests
  duration: 1, // Per second
});

app.use(express.json());
app.use(express.urlencoded({ extended: false, limit: '20kb' }));

// Enable CORS with specific origins
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

// Apply helmet for security headers
app.use(
  helmet({
    originAgentCluster: true, // Enable Origin-Agent-Cluster header
    // contentSecurityPolicy: {
    //   useDefaults: true,
    // },
  })
);

// Rate-limiting middleware
app.use((req, res, next) => {
  rateLimiter
    .consume(req.ip) // Using IP address to limit requests
    .then(() => {
      next(); // If the limit is not reached, continue to the next middleware
    })
    .catch(() => {
      res
        .status(429)
        .json({ message: 'Too many requests, please try again later.' });
    });
});

// MongoDB connection
const mongoURI = process.env.DATABASE_URL.replace(
  '<db_password>',
  process.env.PASSWORD
);

mongoose
  .connect(mongoURI)
  .then(async () => {
    console.log('MongoDB connected');

    await BengalVendor.syncIndexes();
    console.log('BengalVendor indexes synchronized');

    await MaharashtraVendor.syncIndexes();
    console.log('MaharashtraVendor indexes synchronized');

    await RajasthanVendor.syncIndexes();
    console.log('RajasthanVendor indexes synchronized');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });

// Routes
app.use('/api', vendorRoutes);
app.use('/api/query', formRoutes);

app.get('/', async (req, res) => {
  errsole.meta({
    route: '/',
    method: 'GET',
    message: 'Root endpoint hit',
  });
  errsole.log('Root endpoint hit');
  return res
    .status(200)
    .json({ status: 'OK', message: 'Kart Match API is running...' });
});

const parseCoordinate = (coordinateStr) => {
  if (!coordinateStr || typeof coordinateStr !== 'string') return null;

  const cleanedStr = coordinateStr.trim().replace(/\s+/g, '');

  // Match decimal format with direction (e.g., "19.2836N")
  const decimalMatch = cleanedStr.match(/^([\d.]+)[°*"']?([NSWE])$/i);
  if (decimalMatch) {
    let value = parseFloat(decimalMatch[1]);
    const direction = decimalMatch[2].toUpperCase();
    if (['S', 'W'].includes(direction)) value *= -1;
    return Math.round(value * 1e5) / 1e5;
  }

  // Match DMS format like 26*15'44"N or 26°15′44″N
  const dmsMatch = cleanedStr.match(/^(\d+)[°*](\d+)[′'](\d+)[″"]?([NSWE])$/i);
  if (dmsMatch) {
    const degrees = parseInt(dmsMatch[1]);
    const minutes = parseInt(dmsMatch[2]);
    const seconds = parseInt(dmsMatch[3]);
    const direction = dmsMatch[4].toUpperCase();

    let decimal = degrees + minutes / 60 + seconds / 3600;
    if (['S', 'W'].includes(direction)) decimal *= -1;
    return Math.round(decimal * 1e5) / 1e5;
  }

  // Fallback: parse as raw float
  const plain = parseFloat(coordinateStr);
  return isNaN(plain) ? null : Math.round(plain * 1e5) / 1e5;
};

// GeoJSON format is [longitude, latitude]
const toCoordinates = (latStr, lngStr) => {
  const lat = parseCoordinate(latStr);
  const lng = parseCoordinate(lngStr);
  return [lng, lat];
};

app.get('/gen', async (req, res) => {
  // const filePath = path.join(process.cwd(), 'k-new-maha.json');

  // // Path to your CSV file
  const csvFilePath = 'km_Bengal_Merged.csv';
  const fileSavePath = path.join(process.cwd(), 'test.json');

  // This parameter instructs the parser to ignore columns as specified by the regular expression. Example: /(name|age)/ will ignore columns whose header contains "name" or "age"
  // our end column was "location__type"
  // const emptyColumnRegex = /(location__type)/;

  // i have one data that has empty column "name" so i will ignore it
  // const emptyColumnRegex = /(name)/; //this will ignore the "name" column

  csvtojson({
    trim: true,
    output: 'json',
    checkColumns: true,
    // ignoreColumns: emptyColumnRegex,
    quote: '"',
  })
    .fromFile(csvFilePath)
    .then(async (jsonObj) => {
      // Save or log the result
      fs.writeFile(fileSavePath, JSON.stringify(jsonObj, null, 2), 'utf8');
      // fs.writeFileSync('k-new-maha.json', JSON.stringify(jsonObj, null, 2));
      console.log('CSV converted to JSON successfully!');
      res.status(200).json({
        message: 'CSV converted to JSON successfully!',
      });
    })
    .catch((err) => {
      console.error('Error while converting:', err);
      res.status(500).json({ error: 'Failed to convert CSV to JSON' });
    });

  // await MaharashtraVendor.deleteMany({}); // Clear existing data

  // Insert test vendor data
  // await MaharashtraVendor.deleteMany({}); // Clear existing data
});

app.get('/test', async (req, res) => {
  const csvFilePath = 'test.json';
  try {
    // read the JSON file
    fs.readFile(csvFilePath, 'utf8')
      .then(async (data) => {
        const jsonData = JSON.parse(data);
        // Transform data to match schema
        const transformed = jsonData.map((item) => {
          // Helper to convert DMS to decimal
          function dmsToDecimal(dms) {
            // Example: "20°01′10″ N"
            const parts = dms.match(/(\d+)°(\d+)′(\d+)″\s*([NSEW])/);
            if (!parts) return null;
            let [, deg, min, sec, dir] = parts;
            let dec = Number(deg) + Number(min) / 60 + Number(sec) / 3600;
            if (dir === 'S' || dir === 'W') dec = -dec;
            return dec;
          }

          // Use your robust parseCoordinate for both decimal and DMS
          const lat = parseCoordinate(item.latitude);
          const lng = parseCoordinate(item.longitude);

          return {
            name: item.name,
            location: {
              type: 'Point',
              coordinates: [lng, lat], // [longitude, latitude]
            },
            city: item.city,
            state: item.state,
            category: item.category || 'Others',
            foodItems:
              item.foodItems.length > 1
                ? item.foodItems.split(',').map((f) => f.trim())
                : [item.foodItems],
            hygieneRating: item.hygieneRating,
            tasteRating: item.tasteRating,
            hospitalityRating: item.hospitalityRating,
            photoUrl: item.photoUrl,
          };
        });
        await BengalVendor.insertMany(transformed);
        res.status(200).json(jsonData);
      })
      .catch((err) => {
        console.error('Error reading JSON file:', err);
        res.status(500).json({ error: 'Failed to read JSON file' });
      });
  } catch (err) {
    console.error('Error fetching vendors:', err);
    res.status(500).json({ error: 'Failed to fetch vendors' });
  }
});

app.get('/health', (req, res) => {
  errsole.log('Health check endpoint hit');
  res.status(200).json({ status: 'OK' });
});

app.listen(PORT, () => {
  errsole.log(`app running at http://localhost:${PORT}`);
});
