import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { isDeepStrictEqual } from 'node:util';

const tableName = 'Reviews';
const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' }));

export async function saveInvitation(tokenHash) {
  await db.send(new PutCommand({
    TableName: tableName,
    Item: {
      reviewId: 'INVITE#' + tokenHash,
      type: 'invitation',
      status: 'unused',
      createdAt: new Date().toISOString(),
    },
    ConditionExpression: 'attribute_not_exists(reviewId)',
  }));
}

export async function saveOriginal(reviewId, input) {
  const { displayName, organization, formLanguage, avatar, relationship, title, oneWord, recommendation } = input;
  const original = { relationship, title, oneWord, recommendation };
  const fields = { displayName, organization, formLanguage, avatar: avatar ?? null, original };
  const item = {
    reviewId, ...fields, createdAt: new Date().toISOString(),
    status: 'pending', translation: { status: 'queued' },
  };
  try {
    await db.send(new PutCommand({
      TableName: tableName, Item: item, ConditionExpression: 'attribute_not_exists(reviewId)',
    }));
    return { status: 201, item };
  } catch (error) {
    if (error.name !== 'ConditionalCheckFailedException') throw error;
    const { Item: previous } = await db.send(new GetCommand({
      TableName: tableName, Key: { reviewId }, ConsistentRead: true,
    }));
    if (!previous || !Object.entries(fields).every(([key, value]) => isDeepStrictEqual(previous[key], value))) {
      return { status: 409 };
    }
    return { status: 200, item: previous };
  }
}

export async function getReview(reviewId) {
  const { Item } = await db.send(new GetCommand({
    TableName: tableName, Key: { reviewId }, ConsistentRead: true,
  }));
  return Item;
}

export async function claimTranslation(reviewId, attempt) {
  const now = Date.now();
  try {
    await db.send(new UpdateCommand({
      TableName: tableName, Key: { reviewId },
      ConditionExpression: '#tr.#s IN (:queued, :failed) OR (#tr.#s = :processing AND #tr.expiresAt < :now)',
      UpdateExpression: 'SET #tr = :job',
      ExpressionAttributeNames: { '#tr': 'translation', '#s': 'status' },
      ExpressionAttributeValues: {
        ':queued': 'queued', ':failed': 'failed', ':processing': 'processing', ':now': now,
        ':job': { status: 'processing', attempt, expiresAt: now + 60_000 },
      },
    }));
    return true;
  } catch (error) {
    if (error.name === 'ConditionalCheckFailedException') return false;
    throw error;
  }
}

export async function finishTranslation(reviewId, attempt, result) {
  const update = {
    TableName: tableName, Key: { reviewId },
    ConditionExpression: '#tr.#attempt = :attempt',
    ExpressionAttributeNames: { '#tr': 'translation', '#attempt': 'attempt' },
    UpdateExpression: 'SET #tr = :job',
    ExpressionAttributeValues: { ':attempt': attempt, ':job': { status: result ? 'ready' : 'failed' } },
  };
  if (result) {
    update.UpdateExpression += ', #content = :content, sourceLanguage = :source';
    update.ExpressionAttributeNames['#content'] = 'content';
    update.ExpressionAttributeValues[':content'] = result.content;
    update.ExpressionAttributeValues[':source'] = result.sourceLanguage;
  }
  await db.send(new UpdateCommand(update));
}
