import {upgradeTrailers} from './trailers.js';
import mongoose from 'mongoose';
import {seed,upgradeCatalog,refreshDemoSchedule} from './seed.js';
const State=mongoose.model('CinemaState',new mongoose.Schema({_id:String,version:Number,body:mongoose.Schema.Types.Mixed},{versionKey:false,minimize:false}));
export class MongoStore{
 async read(){for(let attempt=0;attempt<12;attempt++){let row=await State.findById('imovies').lean();if(!row){await State.updateOne({_id:'imovies'},{$setOnInsert:{version:0,body:seed()}},{upsert:true});continue}const catalogChanged=upgradeCatalog(row.body),scheduleChanged=refreshDemoSchedule(row.body),trailerChanged=upgradeTrailers(row.body);if(catalogChanged||scheduleChanged||trailerChanged){if(await this.cas(row.version,row.body))return {version:row.version+1,body:row.body};continue}return {version:row.version,body:row.body}}throw new Error('Catalogue initialization is busy. Try again.')}
 async cas(v,body){const r=await State.updateOne({_id:'imovies',version:v},{$set:{body},$inc:{version:1}});return r.modifiedCount===1}
}
export async function connectMongo(uri){if(!uri)throw new Error('MONGODB_URI is required. Set it in .env.');await mongoose.connect(uri);return new MongoStore()}
