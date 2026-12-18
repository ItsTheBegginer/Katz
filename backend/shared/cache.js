'use strict';
const { DynamoDBClient, GetItemCommand, PutItemCommand } = require('@aws-sdk/client-dynamodb');
const { marshall, unmarshall } = require('@aws-sdk/util-dynamodb');
const crypto = require('crypto');

const client = new DynamoDBClient({ region: process.env.AWS_REGION || 'ap-south-1' });
const TABLE = process.env.DYNAMODB_TABLE || 'KatzCache';

async function getCached(key) {
  try {
    const res = await client.send(new GetItemCommand({
      TableName: TABLE,
      Key: marshall({ cacheKey: key })
    }));
    if (!res.Item) return null;
    const item = unmarshall(res.Item);
    if (item.expiresAt && item.expiresAt < Math.floor(Date.now() / 1000)) return null;
    return JSON.parse(item.data);
  } catch { return null; }
}

async function setCached(key, data, ttlSeconds = 600) {
  try {
    await client.send(new PutItemCommand({
      TableName: TABLE,
      Item: marshall({
        cacheKey: key,
        data: JSON.stringify(data),
        expiresAt: Math.floor(Date.now() / 1000) + ttlSeconds
      })
    }));
  } catch (e) { console.error('cache write failed', e.message); }
}

function makeCacheKey(params) {
  return crypto.createHash('md5').update(JSON.stringify(params)).digest('hex');
}

module.exports = { getCached, setCached, makeCacheKey };
