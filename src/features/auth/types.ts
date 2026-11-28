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
