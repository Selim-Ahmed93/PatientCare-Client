export interface AiChatRequest {
  message: string;
}

export interface AiSuggestedDepartment {
  name: string;
  slug: string;
}

export interface AiRecommendedDoctorLocation {
  city?: string;
  state?: string;
  country?: string;
}

export interface AiRecommendedDoctor {
  doctorId: string;
  professionalTitle: string | null;
  specialization: string | null;
  departmentId: string | null;
  clinicName: string | null;
  location: AiRecommendedDoctorLocation | null;
  experienceYears: number | null;
  averageRating: number | null;
  totalRatings: number;
}

export interface AiRecommendedSlot {
  slotId: string;
  doctorId: string | null;
  dateKey: string;
  timeZone: string;
  startAt: string;
  endAt: string;
  consultationFee: number;
  consultationMode: string;
  status: string;
}

export interface AiChatData {
  conversationId: string | null;
  reply: string;
  suggestedDepartment: AiSuggestedDepartment | null;
  recommendedDoctors: AiRecommendedDoctor[];
  recommendedSlots: AiRecommendedSlot[];
  disclaimer: string;
}
