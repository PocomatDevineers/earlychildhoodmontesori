
import jwt, {
  type JwtPayload,
  type SignOptions,
} from "jsonwebtoken";

import { env } from "../config/env.js";

export interface TokenPayload {
  sub: string;
  email: string;
  username: string;
  role: string;
  tokenVersion: number;
  type: "access" | "refresh";
}

type TokenType = TokenPayload["type"];
type TokenIdentity = Omit<TokenPayload, "type">;
type ExpiresIn = NonNullable<SignOptions["expiresIn"]>;

const ISSUER = "early-childhood-api";
const AUDIENCE = "early-childhood-admin";

function signToken(
  identity: TokenIdentity,
  type: TokenType,
  secret: string,
  expiresIn: ExpiresIn
): string {
  return jwt.sign(
    {
      email: identity.email,
      username: identity.username,
      role: identity.role,
      tokenVersion: identity.tokenVersion,
      type,
    },
    secret,
    {
      algorithm: "HS256",
      issuer: ISSUER,
      audience: AUDIENCE,
      subject: identity.sub,
      expiresIn,
    }
  );
}

function verifyToken(
  token: string,
  secret: string,
  expectedType: TokenType
): TokenPayload {
  const decoded = jwt.verify(token, secret, {
    algorithms: ["HS256"],
    issuer: ISSUER,
    audience: AUDIENCE,
  });

  if (typeof decoded === "string") {
    throw new Error("Invalid token payload");
  }

  const payload = decoded as JwtPayload;

  if (
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    typeof payload.username !== "string" ||
    typeof payload.role !== "string" ||
    typeof payload.tokenVersion !== "number" ||
    !Number.isSafeInteger(payload.tokenVersion) ||
    payload.tokenVersion < 0 ||
    payload.type !== expectedType
  ) {
    throw new Error("Invalid token payload");
  }

  return {
    sub: payload.sub,
    email: payload.email,
    username: payload.username,
    role: payload.role,
    tokenVersion: payload.tokenVersion,
    type: expectedType,
  };
}

export function signAccessToken(
  payload: TokenIdentity
): string {
  return signToken(
    payload,
    "access",
    env.JWT_ACCESS_SECRET,
    env.ACCESS_TOKEN_TTL as ExpiresIn
  );
}

export function signRefreshToken(
  payload: TokenIdentity
): string {
  return signToken(
    payload,
    "refresh",
    env.JWT_REFRESH_SECRET,
    env.REFRESH_TOKEN_TTL as ExpiresIn
  );
}

export function verifyAccessToken(
  token: string
): TokenPayload {
  return verifyToken(
    token,
    env.JWT_ACCESS_SECRET,
    "access"
  );
}

export function verifyRefreshToken(
  token: string
): TokenPayload {
  return verifyToken(
    token,
    env.JWT_REFRESH_SECRET,
    "refresh"
  );
}
