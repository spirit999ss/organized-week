export interface SessionDto {
  id: string;
  deviceName: string | null;
  deviceType: string | null;
  userAgent: string | null;
  ipAddress: string | null;
  rememberMe: boolean;
  createdAt: string;
  lastActivityAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export function toSessionDto(
  session: {
    id: string;
    deviceName: string | null;
    deviceType: string | null;
    userAgent: string | null;
    ipAddress: string | null;
    rememberMe: boolean;
    createdAt: Date;
    lastActivityAt: Date;
    expiresAt: Date;
  },
  currentSessionId: string,
): SessionDto {
  return {
    id: session.id,
    deviceName: session.deviceName,
    deviceType: session.deviceType,
    userAgent: session.userAgent,
    ipAddress: session.ipAddress,
    rememberMe: session.rememberMe,
    createdAt: session.createdAt.toISOString(),
    lastActivityAt: session.lastActivityAt.toISOString(),
    expiresAt: session.expiresAt.toISOString(),
    isCurrent: session.id === currentSessionId,
  };
}
