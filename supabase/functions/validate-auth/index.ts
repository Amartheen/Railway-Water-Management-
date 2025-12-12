import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { connect as connectRedis, Redis } from "https://deno.land/x/redis@v0.29.4/mod.ts";

interface ValidateSignupRequest {
  email: string;
  password: string;
  name: string;
}

interface ValidateLoginRequest {
  email: string;
  clientIP?: string;
}

interface ValidationResponse {
  valid: boolean;
  errors?: Record<string, string>;
  rateLimitRemaining?: number;
}

// Constants
const PASSWORD_MIN_LENGTH = 8;
const MAX_LOGIN_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_SIGNUP_ATTEMPTS = 3;
const SIGNUP_RATE_LIMIT_WINDOW_MS = 3600 * 1000; // 1 hour

// In-memory rate limiting (fallback)
const loginAttempts = new Map<string, { count: number; resetTime: number }>();
const signupAttempts = new Map<string, { count: number; resetTime: number }>();

// Redis client (optional)
let redis: Redis | null = null;
const REDIS_HOST = Deno.env.get("REDIS_HOST");
const REDIS_PORT = Deno.env.get("REDIS_PORT");
const REDIS_PASSWORD = Deno.env.get("REDIS_PASSWORD");

async function initRedis() {
  if (REDIS_HOST && REDIS_PORT) {
    try {
      redis = await connectRedis({
        hostname: REDIS_HOST,
        port: parseInt(REDIS_PORT),
        password: REDIS_PASSWORD || undefined,
      });
      console.log("Redis connected for rate limiting");
    } catch (err) {
      console.warn("Failed to connect to Redis, falling back to memory rate limiting:", err);
      redis = null;
    }
  }
}

function getClientIdentifier(email: string, clientIP?: string): string {
  // Use IP if available, otherwise email
  return clientIP || email.toLowerCase();
}

async function checkRateLimit(
  identifier: string,
  attemptsMap: Map<string, { count: number; resetTime: number }>,
  maxAttempts: number,
  windowMs: number,
  keyPrefix = "rl"
): Promise<{ allowed: boolean; remaining: number }> {
  // If Redis is configured, use it for atomic counters
  if (redis) {
    try {
      const key = `${keyPrefix}:${identifier}`;
      const windowSeconds = Math.floor(windowMs / 1000);
      const current = await redis.incr(key);
      if (current === 1) {
        await redis.expire(key, windowSeconds);
      }
      const allowed = current <= maxAttempts;
      const remaining = Math.max(0, maxAttempts - current);
      return { allowed, remaining };
    } catch (err) {
      console.warn("Redis rate limit check failed, falling back to memory:", err);
      // fall through to memory-based below
    }
  }

  // Memory fallback
  const now = Date.now();
  const entry = attemptsMap.get(identifier);

  if (!entry || now > entry.resetTime) {
    attemptsMap.set(identifier, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxAttempts - 1 };
  }

  if (entry.count >= maxAttempts) {
    return { allowed: false, remaining: 0 };
  }

  entry.count++;
  return { allowed: true, remaining: maxAttempts - entry.count };
}

function validatePassword(password: string): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!password || password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
  }
  if (!/[A-Z]/.test(password)) {
    errors.password = errors.password ? `${errors.password}; Must contain uppercase letter` : "Must contain uppercase letter";
  }
  if (!/[a-z]/.test(password)) {
    errors.password = errors.password ? `${errors.password}; Must contain lowercase letter` : "Must contain lowercase letter";
  }
  if (!/[0-9]/.test(password)) {
    errors.password = errors.password ? `${errors.password}; Must contain number` : "Must contain number";
  }

  return errors;
}

function validateEmail(email: string): Record<string, string> {
  const errors: Record<string, string> = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || !emailRegex.test(email)) {
    errors.email = "Please enter a valid email address";
  }

  return errors;
}

function validateName(name: string): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!name || name.trim().length === 0) {
    errors.name = "Name is required";
  } else if (name.length > 100) {
    errors.name = "Name must be 100 characters or less";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters";
  }

  return errors;
}

async function validateSignup(req: ValidateSignupRequest): Promise<ValidationResponse> {
  const errors: Record<string, string> = {};

  // Check rate limit on signup
  const identifier = req.email.toLowerCase();
  const rateLimit = await checkRateLimit(
    identifier,
    signupAttempts,
    MAX_SIGNUP_ATTEMPTS,
    SIGNUP_RATE_LIMIT_WINDOW_MS,
    "signup"
  );

  if (!rateLimit.allowed) {
    return {
      valid: false,
      errors: { form: "Too many signup attempts. Please try again in 1 hour." },
    };
  }

  // Validate name
  Object.assign(errors, validateName(req.name));

  // Validate email
  Object.assign(errors, validateEmail(req.email));

  // Validate password
  Object.assign(errors, validatePassword(req.password));

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  // Check email uniqueness via Supabase
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") || "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
    );

    const { data: existingUser } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", req.email)
      .maybeSingle();

    if (existingUser) {
      return {
        valid: false,
        errors: { email: "This email is already registered. Please login instead." },
      };
    }
  } catch (error) {
    console.error("Email check failed:", error);
    // Don't block signup if check fails
  }

  return { valid: true, rateLimitRemaining: rateLimit.remaining };
}

async function validateLogin(req: ValidateLoginRequest): Promise<ValidationResponse> {
  const errors: Record<string, string> = {};
  const identifier = getClientIdentifier(req.email, req.clientIP);

  // Check rate limit on login
  const rateLimit = await checkRateLimit(
    identifier,
    loginAttempts,
    MAX_LOGIN_ATTEMPTS,
    RATE_LIMIT_WINDOW_MS,
    "login"
  );

  if (!rateLimit.allowed) {
    return {
      valid: false,
      errors: { form: "Too many login attempts. Please wait 1 minute before trying again." },
      rateLimitRemaining: 0,
    };
  }

  // Basic email validation
  Object.assign(errors, validateEmail(req.email));

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, rateLimitRemaining: rateLimit.remaining };
}

serve(async (req) => {
  // Initialize Redis once
  if (!redis) {
    await initRedis();
  }

  // CORS headers
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  try {
    const url = new URL(req.url);
    const action = url.searchParams.get("action");
    const body = await req.json();

    let response: ValidationResponse;

    if (action === "signup") {
      response = await validateSignup(body as ValidateSignupRequest);
    } else if (action === "login") {
      const clientIP =
        req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
        req.headers.get("x-real-ip") ||
        "unknown";
      response = await validateLogin({ ...body, clientIP });
    } else {
      return new Response(JSON.stringify({ error: "Invalid action" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(response), {
      status: response.valid ? 200 : 400,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("Validation error:", error);
    return new Response(
      JSON.stringify({
        valid: false,
        errors: { form: "Validation service error" },
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});
