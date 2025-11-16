export interface LambdaEvent {
  httpMethod: "GET" | "POST" | "OPTIONS";
  body?: string | null;
}

export interface LambdaResponse {
statusCode: number;
  headers: { [key: string]: string };
  body: string;
}
