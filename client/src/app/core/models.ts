export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface WorkerProfile {
  _id: string;
  name: string;
  skill: string;
  location: string;
  phone: string;
  experienceYears: number;
  dailyRate: number;
  bio: string;
  available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkerSearchResult {
  workers: WorkerProfile[];
  total: number;
  page: number;
  pages: number;
}

export interface ListingInput {
  name: string;
  skill: string;
  location: string;
  phone: string;
  experienceYears: number;
  dailyRate: number;
  bio: string;
  available: boolean;
}
