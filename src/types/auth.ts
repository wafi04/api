export type Register = {
  username: string;
  name: string;
  email: string;
  password: string;
};
export interface AuthTokens {
  accessToken: string;
}
export interface TokenVerificationResult {
  isValid: boolean;
  payload?: TokenPayload;
  error?: string;
}
export interface TokenPayload {
  sub: string;
  role: string;
  username: string;
}

export type Login = {
  username: string;
  password: string;
};
