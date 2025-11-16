import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
} from "@aws-sdk/lib-dynamodb";
import crypto from "crypto";
import { TodoItem } from "./interfaces/to-do";
import { LambdaEvent, LambdaResponse } from "./interfaces/lambda";

const client = new DynamoDBClient({ region: "us-east-2" });
const db = DynamoDBDocumentClient.from(client);
const TABLE_NAME = "tec-practicantes-todo";

export const handler = async (event: LambdaEvent): Promise<LambdaResponse> => {
  const method = event.httpMethod;

  if (method === "OPTIONS") {
    return buildResponse(200, "");
  }

  if (method === "GET") {
    try {
      const result = await db.send(new ScanCommand({ TableName: TABLE_NAME }));
      const items: TodoItem[] = (result.Items as TodoItem[]) || [];
      return buildResponse(200, items);
    } catch (error: unknown) {
      return buildResponse(500, { error: (error as Error).message });
    }
  }

  if (method === "POST") {
    if (!event.body) return buildResponse(400, { error: "Body requerido" });

    try {
      const payload = JSON.parse(event.body) as { titulo?: string };
      if (!payload.titulo || typeof payload.titulo !== "string") {
        return buildResponse(400, {
          error: "El campo 'titulo' es obligatorio y debe ser un string",
        });
      }

      const newItem: TodoItem = {
        id: crypto.randomUUID(),
        titulo: payload.titulo,
        completada: false,
      };

      await db.send(new PutCommand({ TableName: TABLE_NAME, Item: newItem }));

      return buildResponse(201, newItem);
    } catch (error: unknown) {
      return buildResponse(500, { error: (error as Error).message });
    }
  }

  return buildResponse(405, { error: "Método no permitido" });
};

function buildResponse(statusCode: number, body: unknown): LambdaResponse {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  };
}
