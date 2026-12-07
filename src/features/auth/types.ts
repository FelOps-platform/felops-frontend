export interface User {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  avatarUrl?: string;
  createdAt: string;
}

export interface UserDto {
  id?: string;
  email?: string;
  name?: string;
  fullName?: string;
  emailVerified?: boolean;
  email_verified?: boolean;
  avatarUrl?: string | null;
  avatar_url?: string | null;
  createdAt?: string;
  created_at?: string;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignInResponse {
  accessToken: string;
  user: User;
}

export interface SignUpRequest {
  name: string;
  email: string;
  password: string;
}

export interface SignUpResponse {
  message?: string;
}

export interface VerifyEmailRequest {
  email: string;
  code: string;
  password: string;
}

export type VerifyEmailResponse = SignInResponse;

export interface ResendVerificationRequest {
  email: string;
}

export type ResendVerificationResponse = SignUpResponse;

export interface RequestPasswordResetRequest {
  email: string;
}

export type RequestPasswordResetResponse = SignUpResponse;

export interface VerifyPasswordResetRequest {
  email: string;
  code: string;
}

export interface VerifyPasswordResetResponse {
  resetToken: string;
}

export interface ConfirmPasswordResetRequest {
  resetToken: string;
  newPassword: string;
}

export interface ConfirmPasswordResetResponse {
  message?: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  user?: User;
}

export type AuthActionResult =
  | { ok: true }
  | { ok: false; error: string; unverified?: boolean };
