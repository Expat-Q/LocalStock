import { NextResponse } from "next/server";

const ACTION_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Content-Encoding, Accept-Encoding",
  "Content-Type": "application/json",
};

export async function GET() {
  return NextResponse.json(
    {
      rules: [
        { pathPattern: "/blink/*", apiPath: "/api/actions/buy/*" },
        { pathPattern: "/shield*", apiPath: "/api/actions/buy/SPYx" },
        { pathPattern: "/api/actions/**", apiPath: "/api/actions/**" },
      ],
    },
    { headers: ACTION_HEADERS }
  );
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: ACTION_HEADERS });
}
