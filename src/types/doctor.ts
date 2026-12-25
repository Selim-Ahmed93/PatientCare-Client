import type { Pagination } from "@/types/api";

export type DoctorSort =
  | "fee_asc"
  | "fee_desc"
  | "rating"
  | "experience"
  | "newest";

export interface DoctorLocation {
  city: string;
  state?: string;
  country: string;
}

export interface DoctorDepartment {
  id: string;
  name: string;
  slug: string;
}

export interface Doctor {
  userId: string;
  name: string;
  image: string | null;
  professionalTitle: string;
  specialization: string;
  qualifications: string[];
  experienceYears: number;
  department: DoctorDepartment;
  clinicName: string;
  consultationFee: number;
  consultationModes: string[];
  location: DoctorLocation;
  averageRating: number;
  totalRatings: number;
  isVerified: boolean;
  createdAt: string;
}

export interface DoctorDetail {
  _id: string;
  userId: string;
  name: string;
  image?: string | null;
  professionalTitle: string;
  specialization: string;
  qualifications?: string[];
  experienceYears: number;
  department: DoctorDepartment;
  clinicName?: string | null;
  consultationFee: number;
  consultationModes?: string[];
  location?: DoctorLocation;
  averageRating: number;
  totalRatings: number;
  isVerified: boolean;
  createdAt: string;
}

export interface DoctorCatalogResponse {
  success: boolean;
  message: string;
  data: Doctor[];
  pagination: Pagination;
}

export interface DoctorQueryParams {
  departmentId?: string;
  minFee?: number;
  maxFee?: number;
  city?: string;
  state?: string;
  country?: string;
  search?: string;
  sort?: DoctorSort;
  page?: number;
  limit?: number;
}
