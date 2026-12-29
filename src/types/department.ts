export interface Department {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDepartmentInput {
  name: string;
  slug?: string;
  description?: string;
  icon?: string;
}

export interface UpdateDepartmentInput {
  name?: string;
  slug?: string;
  description?: string;
  icon?: string;
  isActive?: boolean;
}
