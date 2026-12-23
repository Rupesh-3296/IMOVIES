import 'dotenv/config';
import mongoose from 'mongoose';
import {connectMongo} from './mongo.js';
const store=await connectMongo(process.env.MONGODB_URI);const {body}=await store.read();console.log('Catalog contains',body.movies.length,'movies and',body.theatres.length,'theatres.');await mongoose.disconnect();
