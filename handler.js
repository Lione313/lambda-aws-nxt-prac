"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const crypto_1 = __importDefault(require("crypto"));
const client = new client_dynamodb_1.DynamoDBClient({ region: "us-east-2" });
const db = lib_dynamodb_1.DynamoDBDocumentClient.from(client);
const TABLE_NAME = "tec-practicantes-todo";
const handler = async (event) => {
    const method = event.httpMethod;
    if (method === "OPTIONS") {
        return buildResponse(200, "");
    }
    if (method === "GET") {
        try {
            const result = await db.send(new lib_dynamodb_1.ScanCommand({ TableName: TABLE_NAME }));
            const items = result.Items || [];
            return buildResponse(200, items);
        }
        catch (error) {
            return buildResponse(500, { error: error.message });
        }
    }
    if (method === "POST") {
        if (!event.body)
            return buildResponse(400, { error: "Body requerido" });
        try {
            const payload = JSON.parse(event.body);
            if (!payload.titulo || typeof payload.titulo !== "string") {
                return buildResponse(400, {
                    error: "El campo 'titulo' es obligatorio y debe ser un string",
                });
            }
            const newItem = {
                id: crypto_1.default.randomUUID(),
                titulo: payload.titulo,
                completada: false,
            };
            await db.send(new lib_dynamodb_1.PutCommand({ TableName: TABLE_NAME, Item: newItem }));
            return buildResponse(201, newItem);
        }
        catch (error) {
            return buildResponse(500, { error: error.message });
        }
    }
    return buildResponse(405, { error: "Método no permitido" });
};
exports.handler = handler;
function buildResponse(statusCode, body) {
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
