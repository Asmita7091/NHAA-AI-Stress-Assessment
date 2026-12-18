export type UserRole = 'PUBLIC' | 'OFFICER' | 'COUNSELLOR' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  officialId?: string;
  department?: string;
  phone?: string;
  avatar?: string;
  createdAt: string;
  accountType?: 'PUBLIC' | 'OFFICIAL' | string;
  isApproved?: boolean;
  status: 'ACTIVE' | 'INACTIVE';
  lastActive?: string;
  
  // Registration fields
  dob?: string;
  age?: number;
  address?: string;
  gender?: string;
  occupation?: string;
  latitude?: number;
  longitude?: number;
  locationAddress?: string;
  agreedTerms?: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
