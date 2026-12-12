# Authentication & Account-Linking Workflow

> **Document Status:** Phase 1.1 — Corrected after Validation Audit
> **Source:** Developer Handoff §8, DTR System §4
> **Last Updated:** 2026-12-12

---

## 1. Authentication Overview

The system supports two authentication methods:
1. **Google OAuth (OpenID Connect)** — Primary method
2. **Username/Password** — Fallback for admin-created accounts

Both methods resolve to a single internal user identity. Safe account linking is required — do not merge accounts solely based on unverified email match.

---

## 2. Authentication Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                 │
├─────────────────────────────┬───────────────────────────────────┤
│   WEB (React + Vite)        │   ANDROID (React Native + Expo)   │
│                             │                                   │
│   • Google Sign-In          │   • Google Sign-In                │
│   • Email/Password          │   • Email/Password                │
│   • Session Cookies         │   • Secure Token Storage          │
└──────────────┬──────────────┴──────────────┬────────────────────┘
               │                             │
               │         HTTPS/TLS           │
               │                             │
               ▼                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (Express)                          │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │   Auth      │  │   Session   │  │   Account   │            │
│  │   Routes    │  │   Manager   │  │   Linking   │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │   Google    │  │   Password  │  │   Token     │            │
│  │   OAuth     │  │   Auth      │  │   Service   │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                               │ Prisma
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE (PostgreSQL)                      │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │    users    │  │   sessions  │  │  user_roles │            │
│  │             │  │             │  │             │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Google OAuth Flow

### 3.1 Sequence Diagram

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Client  │     │ Backend  │     │ Google   │     │Database  │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │
     │ 1. User clicks │                │                │
     │    "Sign in    │                │                │
     │    with Google"│                │                │
     │                │                │                │
     │ 2. Request     │                │                │
     │    Google ID   │                │                │
     │    token       │                │                │
     │                │                │                │
     │ 3. POST /auth/ │                │                │
     │    google      │                │                │
     │    {id_token}  │                │                │
     │───────────────▶│                │                │
     │                │                │                │
     │                │ 4. Verify ID   │                │
     │                │    token with  │                │
     │                │    Google      │                │
     │                │                │                │
     │                │ 5. Validate    │                │
     │                │    issuer,     │                │
     │                │    audience,   │                │
     │                │    expiry,     │                │
     │                │    email       │                │
     │                │                │                │
     │                │ 6. Find or     │                │
     │                │    create user │                │
     │                │───────────────▶│                │
     │                │                │                │
     │                │ 7. Return user │                │
     │                │    + roles     │                │
     │                │◀───────────────│                │
     │                │                │                │
     │                │ 8. Create      │                │
     │                │    session     │                │
     │                │───────────────▶│                │
     │                │                │                │
     │ 9. Return      │                │                │
     │    access +    │                │                │
     │    refresh     │                │                │
     │    tokens      │                │                │
     │◀───────────────│                │                │
     │                │                │                │
     │ 10. Store      │                │                │
     │     tokens     │                │                │
     │     securely   │                │                │
```

### 3.2 Google Token Verification

```typescript
// Conceptual verification steps
async function verifyGoogleToken(idToken: string): Promise<GooglePayload> {
  // 1. Verify token signature with Google's public keys
  const ticket = await oauth2Client.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID
  });

  // 2. Extract payload
  const payload = ticket.getPayload();

  // 3. Validate claims
  if (!payload.email_verified) {
    throw new Error('Email not verified');
  }

  if (payload.aud !== process.env.GOOGLE_CLIENT_ID) {
    throw new Error('Invalid audience');
  }

  if (payload.iss !== 'https://accounts.google.com' && 
      payload.iss !== 'accounts.google.com') {
    throw new Error('Invalid issuer');
  }

  // 4. Check expiry
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp < now) {
    throw new Error('Token expired');
  }

  return payload;
}
```

### 3.3 Account Resolution Logic

```typescript
// Find or create user from Google auth
async function resolveGoogleUser(payload: GooglePayload): Promise<User> {
  // 1. Check if user exists by google_id
  let user = await db.users.findUnique({
    where: { google_id: payload.sub }
  });

  if (user) {
    // Update last login
    await db.users.update({
      where: { id: user.id },
      data: { last_login_at: new Date() }
    });
    return user;
  }

  // 2. Check if user exists by email (for account linking)
  user = await db.users.findUnique({
    where: { email: payload.email }
  });

  if (user) {
    // SECURITY: Only link if email is verified
    if (!payload.email_verified) {
      throw new Error('Cannot link unverified email');
    }

    // Check if user already has google_id linked to different account
    if (user.google_id && user.google_id !== payload.sub) {
      throw new Error('Google account already linked to different user');
    }

    // Link Google account
    user = await db.users.update({
      where: { id: user.id },
      data: {
        google_id: payload.sub,
        email_verified: true,
        last_login_at: new Date()
      }
    });
    return user;
  }

  // 3. Create new user
  user = await db.users.create({
    data: {
      email: payload.email,
      first_name: payload.given_name,
      last_name: payload.family_name,
      google_id: payload.sub,
      avatar_url: payload.picture,
      email_verified: payload.email_verified,
      last_login_at: new Date()
    }
  });

  // 4. Assign default role (intern) - requires admin approval for other roles
  await assignDefaultRole(user.id);

  return user;
}
```

---

## 4. Password Authentication Flow

### 4.1 Sequence Diagram

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Client  │     │ Backend  │     │Database  │     │  Email   │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │
     │ 1. POST /auth/ │                │                │
     │    login       │                │                │
     │    {email,     │                │                │
     │     password}  │                │                │
     │───────────────▶│                │                │
     │                │                │                │
     │                │ 2. Find user   │                │
     │                │    by email    │                │
     │                │───────────────▶│                │
     │                │                │                │
     │                │ 3. Verify      │                │
     │                │    password    │                │
     │                │    (Argon2id)  │                │
     │                │                │                │
     │                │ 4. Check       │                │
     │                │    account     │                │
     │                │    status      │                │
     │                │                │                │
     │ 5. Return      │                │                │
     │    tokens      │                │                │
     │◀───────────────│                │                │
     │                │                │                │
     │ 6. Store       │                │                │
     │    tokens      │                │                │
```

### 4.2 Password Hashing (Argon2id)

```typescript
import argon2 from 'argon2';

// Hash password
async function hashPassword(password: string): Promise<string> {
  return await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,  // 64 MB
    timeCost: 3,        // 3 iterations
    parallelism: 4      // 4 threads
  });
}

// Verify password
async function verifyPassword(hash: string, password: string): Promise<boolean> {
  return await argon2.verify(hash, password);
}
```

### 4.3 Login Validation

```typescript
async function passwordLogin(email: string, password: string) {
  // 1. Find user
  const user = await db.users.findUnique({ where: { email } });
  
  if (!user) {
    throw new Error('Invalid credentials'); // Don't reveal if user exists
  }
  
  // 2. Check account status
  if (!user.is_active) {
    throw new Error('Account is deactivated');
  }
  
  // 3. Check if user has password (not Google-only)
  if (!user.password_hash) {
    throw new Error('Please use Google sign-in');
  }
  
  // 4. Verify password
  const isValid = await verifyPassword(user.password_hash, password);
  if (!isValid) {
    throw new Error('Invalid credentials');
  }
  
  // 5. Update last login
  await db.users.update({
    where: { id: user.id },
    data: { last_login_at: new Date() }
  });
  
  // 6. Create session
  return createSession(user);
}
```

---

## 5. Session Management

### 5.1 Token Strategy

| Token Type | Purpose | Expiry | Storage |
|------------|---------|--------|---------|
| **Access Token** | API authentication | 1 hour | Memory/Header |
| **Refresh Token** | Get new access token | 30 days | Secure storage |
| **Session Token** | Web session | 7 days | HttpOnly cookie |

### 5.2 JWT Structure

```typescript
// Access Token Payload
interface AccessTokenPayload {
  sub: string;           // User ID
  email: string;
  roles: string[];
  permissions: string[];
  iat: number;           // Issued at
  exp: number;           // Expiry
  iss: string;           // Issuer
  aud: string;           // Audience
}

// Refresh Token Payload
interface RefreshTokenPayload {
  sub: string;           // User ID
  type: 'refresh';
  jti: string;           // JWT ID for revocation
  iat: number;
  exp: number;
}
```

### 5.3 Session Creation

```typescript
async function createSession(user: User, deviceInfo?: DeviceInfo) {
  // 1. Generate tokens
  const accessToken = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      roles: user.roles,
      permissions: user.permissions
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: '1h' }
  );

  const refreshToken = jwt.sign(
    {
      sub: user.id,
      type: 'refresh',
      jti: uuidv4()
    },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: '30d' }
  );

  // 2. Store session in database
  await db.sessions.create({
    data: {
      user_id: user.id,
      token: refreshToken,
      device_info: deviceInfo,
      ip_address: getClientIp(),
      user_agent: getUserAgent(),
      expires_at: addDays(new Date(), 30)
    }
  });

  return { accessToken, refreshToken };
}
```

### 5.4 Token Refresh

```typescript
async function refreshAccessToken(refreshToken: string) {
  // 1. Verify refresh token
  const payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  
  if (payload.type !== 'refresh') {
    throw new Error('Invalid token type');
  }
  
  // 2. Check session exists and not expired
  const session = await db.sessions.findUnique({
    where: { token: refreshToken }
  });
  
  if (!session || session.expires_at < new Date()) {
    throw new Error('Session expired');
  }
  
  // 3. Get user
  const user = await db.users.findUnique({
    where: { id: payload.sub },
    include: { roles: true }
  });
  
  if (!user || !user.is_active) {
    throw new Error('User not found or inactive');
  }
  
  // 4. Generate new access token
  const newAccessToken = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      roles: user.roles.map(r => r.name),
      permissions: user.roles.flatMap(r => r.permissions)
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: '1h' }
  );
  
  return { accessToken: newAccessToken };
}
```

### 5.5 Logout

```typescript
async function logout(refreshToken: string) {
  // 1. Verify token
  const payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  
  // 2. Delete session
  await db.sessions.deleteMany({
    where: {
      user_id: payload.sub,
      token: refreshToken
    }
  });
  
  // 3. Optionally blacklist token (if using Redis)
  // await redis.set(`blacklist:${payload.jti}`, '1', 'EX', 30 * 24 * 3600);
}
```

### 5.6 Email-Based Token Storage (Password Reset, Email Verification, Invitations)

Three single-use token types are persisted server-side — **only SHA-256 hashes are stored**, never raw tokens:

| Token Type | Table | Expiry | Single-use | Revocation |
|------------|-------|--------|------------|------------|
| Password reset | `password_reset_tokens` | 1 hour | Yes (`used_at`) | New request invalidates prior unused tokens for that user |
| Email verification | `email_verification_tokens` | 24 hours | Yes (`used_at`) | New send invalidates prior unused tokens |
| Invitation | `invitation_tokens` | 7 days | Yes (`used_at`/`accepted_at`) | Admin re-invite invalidates prior token for that email |

```typescript
// Generation & storage pattern (conceptual)
async function issueToken(userId: string, purpose: 'reset' | 'verify') {
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  await db.password_reset_tokens.create({
    data: {
      userId,
      tokenHash,                       // hash only — raw never stored
      expiresAt: addHours(new Date(), 1)
    }
  });

  // Invalidate any prior unused tokens for this user+purpose
  // (application-enforced, per ERD doc §2.10)

  await emailService.send(user.email, buildLink(rawToken)); // raw token only in email
}

// Consumption
async function consumeToken(rawToken: string) {
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const record = await db.password_reset_tokens.findUnique({
    where: { token_hash: tokenHash }
  });

  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new Error('INVALID_TOKEN');
  }

  await db.password_reset_tokens.update({
    where: { id: record.id },
    data: { usedAt: new Date() }      // single-use enforcement
  });

  return record.userId;
}
```

**Session revocation:** sessions are revoked by deleting the `sessions` row (logout, password change, admin action, device revoke). Refresh tokens are verified against `sessions` on every refresh, so deletion = immediate revocation. Access tokens expire naturally (≤1h) — no blacklist needed for MVP.

---

## 6. Account Linking

### 6.1 Linking Scenarios

| Scenario | Action | Security Check |
|----------|--------|----------------|
| Google login, user exists by email | Link Google ID to existing account | Email must be verified |
| Password login, user has Google linked | Allow password login | Password must be correct |
| User wants to link Google to password account | Manual linking required | Must be authenticated |
| User wants to unlink Google | Manual unlinking | Must have password set |

### 6.2 Manual Account Linking

```typescript
// Link Google account to existing password account
async function linkGoogleAccount(userId: string, googleIdToken: string) {
  // 1. Verify user is authenticated
  const user = await db.users.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');
  
  // 2. Verify Google token
  const payload = await verifyGoogleToken(googleIdToken);
  
  // 3. Check if Google ID already linked to another user
  const existingLink = await db.users.findUnique({
    where: { google_id: payload.sub }
  });
  
  if (existingLink && existingLink.id !== userId) {
    throw new Error('Google account already linked to different user');
  }
  
  // 4. Check email matches (security)
  if (payload.email !== user.email) {
    throw new Error('Google email does not match account email');
  }
  
  // 5. Link account
  await db.users.update({
    where: { id: userId },
    data: {
      google_id: payload.sub,
      email_verified: true
    }
  });
  
  return { success: true };
}
```

### 6.3 Account Unlinking

```typescript
// Unlink Google account (requires password set)
async function unlinkGoogleAccount(userId: string, password: string) {
  const user = await db.users.findUnique({ where: { id: userId } });
  
  if (!user.password_hash) {
    throw new Error('Cannot unlink Google - no password set');
  }
  
  // Verify password
  const isValid = await verifyPassword(user.password_hash, password);
  if (!isValid) {
    throw new Error('Invalid password');
  }
  
  // Unlink Google
  await db.users.update({
    where: { id: userId },
    data: { google_id: null }
  });
  
  return { success: true };
}
```

---

## 7. Security Measures

### 7.1 Password Requirements

```typescript
const passwordSchema = z.object({
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long')
    .regex(/[A-Z]/, 'Must contain uppercase letter')
    .regex(/[a-z]/, 'Must contain lowercase letter')
    .regex(/[0-9]/, 'Must contain number')
    .regex(/[^A-Za-z0-9]/, 'Must contain special character')
});
```

### 7.2 Rate Limiting

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/auth/login` | 5 attempts | 15 minutes |
| `/auth/forgot-password` | 3 requests | 1 hour |
| `/auth/reset-password` | 3 attempts | 15 minutes |
| `/auth/google` | 10 attempts | 1 minute |

### 7.3 Account Lockout

```typescript
// Lock account after failed attempts
async function handleFailedLogin(userId: string) {
  const user = await db.users.findUnique({ where: { id: userId } });
  const failedAttempts = (user.failed_attempts || 0) + 1;
  
  await db.users.update({
    where: { id: userId },
    data: {
      failed_attempts: failedAttempts,
      locked_until: failedAttempts >= 5 
        ? addMinutes(new Date(), 30) 
        : null
    }
  });
  
  if (failedAttempts >= 5) {
    // Send email notification
    await sendAccountLockedEmail(user.email);
  }
}
```

### 7.4 Session Security

**Transport split (approved Phase 1.1):**
- **Web:** HttpOnly `Secure` `SameSite=Strict` session cookie carrying the refresh token; access token returned in body or short-lived cookie. CSRF double-submit token on mutations.
- **Android:** Bearer access token in `Authorization` header; refresh token in `expo-secure-store`. No cookies.

- **HttpOnly cookies** for web (prevents XSS)
- **Secure flag** for HTTPS only
- **SameSite=Strict** for CSRF protection
- **Token rotation** on refresh
- **Session invalidation** on password change
- **Device tracking** for suspicious activity

---

## 8. Mobile-Specific Considerations

### 8.1 Secure Token Storage (expo-secure-store)

```typescript
import * as SecureStore from 'expo-secure-store';

// Store tokens securely
await SecureStore.setItemAsync('access_token', accessToken);
await SecureStore.setItemAsync('refresh_token', refreshToken);
await SecureStore.setItemAsync('user_data', JSON.stringify(user));

// Retrieve tokens
const accessToken = await SecureStore.getItemAsync('access_token');
const refreshToken = await SecureStore.getItemAsync('refresh_token');

// Delete on logout
await SecureStore.deleteItemAsync('access_token');
await SecureStore.deleteItemAsync('refresh_token');
await SecureStore.deleteItemAsync('user_data');
```

### 8.2 Biometric Authentication (Future)

```typescript
// Optional biometric unlock
import * as LocalAuthentication from 'expo-local-authentication';

async function authenticateWithBiometrics(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  
  if (!hasHardware || !isEnrolled) return false;
  
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Authenticate to access OJT DTR',
    fallbackLabel: 'Use password',
    disableDeviceFallback: false
  });
  
  return result.success;
}
```

### 8.3 Offline Session Handling

```typescript
// Cache auth for offline access (camelCase per naming convention)
interface CachedAuth {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  roles: string[];
  permissions: string[];
}

// Validate offline session
function isOfflineSessionValid(cached: CachedAuth): boolean {
  const now = new Date();
  const expiresAt = new Date(cached.expiresAt);
  
  // Allow offline access if within grace period (24h after expiry)
  const gracePeriod = 24 * 60 * 60 * 1000; // 24 hours
  return now.getTime() < expiresAt.getTime() + gracePeriod;
}
```

---

## 9. API Endpoints Summary

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/api/v1/auth/google` | No | Google OAuth login |
| POST | `/api/v1/auth/login` | No | Password login |
| POST | `/api/v1/auth/refresh` | No | Refresh access token |
| POST | `/api/v1/auth/logout` | Yes | Logout |
| POST | `/api/v1/auth/logout-all` | Yes | Revoke all sessions except current |
| GET | `/api/v1/auth/sessions` | Yes | List own sessions/devices |
| DELETE | `/api/v1/auth/sessions/:id` | Yes | Revoke specific session |
| POST | `/api/v1/auth/link-google` | Yes | Link Google account |
| POST | `/api/v1/auth/unlink-google` | Yes | Unlink Google account |
| POST | `/api/v1/auth/forgot-password` | No | Request password reset |
| POST | `/api/v1/auth/reset-password` | No | Reset password |
| POST | `/api/v1/auth/verify-email` | No | Verify email via token |
| POST | `/api/v1/auth/accept-invitation` | No | Complete invited registration |
| GET | `/api/v1/users/me` | Yes | Get current user |
| PUT | `/api/v1/users/me` | Yes | Update current user |
| PUT | `/api/v1/users/me/password` | Yes | Change password |

---

## 10. Open Questions

| # | Question | Impact | Status |
|---|----------|--------|--------|
| 1 | Should we support SSO/SAML for organization? | Enterprise | ❓ Future consideration |
| 2 | Should we support 2FA/MFA? | Security | ❓ Recommended for production |
| 3 | Should we support magic link login? | UX | ❓ Alternative to password |
| 4 | Should we support social login beyond Google? | UX | ❓ Only Google per docs |
| 5 | How long should offline session last? | Security | ❓ Suggest 24h grace period |
| 6 | Should we implement device fingerprinting? | Security | ❓ For fraud detection |

---

## 11. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-12 | Devin (Phase 1) | Initial auth workflow design |
| 1.1 | 2026-12-12 | Devin (Phase 1.1) | Audit corrections: token storage/revocation section, cookie-vs-bearer transport, missing endpoints (verify-email, accept-invitation, sessions), camelCase cached auth |
