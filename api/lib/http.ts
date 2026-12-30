import type { IncomingMessage, ServerResponse } from 'node:http';

// What Vercel adds to Node's request and response in a serverless function.
// Kept here because the @vercel/node package brings a build tool, with its
// security alerts, for only these two types.
export type VercelRequest = IncomingMessage & {
  query: { [key: string]: string | string[] };
  cookies: { [key: string]: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
};

export type VercelResponse = ServerResponse & {
  send: (body: unknown) => VercelResponse;
  json: (body: unknown) => VercelResponse;
  status: (statusCode: number) => VercelResponse;
};
