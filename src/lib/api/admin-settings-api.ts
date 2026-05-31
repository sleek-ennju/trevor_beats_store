import { apiClient } from "@/lib/api/api-client";

export type AdminProfileUser = {
  uuid: string;
  username: string;
  email: string;
  phone: string | null;
  status: string;
  roles: string;
  created_at: string;
  oauth_provider: string | null;
  oauth_uid: string | null;
  profile_picture: string | null;
  avatar: string | null;
  name: string;
  created_at_formatted: string;
};

export type GetAdminProfileData = {
  user: AdminProfileUser;
};

export async function getAdminProfile(token: string) {
  return apiClient<GetAdminProfileData>("/admin/me", {
    method: "GET",
    token,
  });
}

// Update admin profile
export type UpdateAdminProfilePayload = {
  name: string;
  username: string;
  email: string;
  phone: string;
  photo?: File | null;
};

export type UpdateAdminProfileResponse = {
  success: boolean;
  message: string;
};

export async function updateAdminProfile(
  token: string,
  payload: UpdateAdminProfilePayload
) {
  const formData = new FormData();

  formData.append("name", payload.name);
  formData.append("username", payload.username);
  formData.append("email", payload.email);
  formData.append("phone", payload.phone);

  if (payload.photo) {
    formData.append("photo", payload.photo);
  }

  return apiClient<UpdateAdminProfileResponse>("/admin/update", {
    method: "POST",
    token,
    body: formData,
  });
}


// Change admin password
export type ChangeAdminPasswordPayload = {
  email: string;
  password: string;
  confirmPassword: string;
};

export type ChangeAdminPasswordResponse = {
  success: boolean;
  message: string;
};

export async function changeAdminPassword(
  token: string,
  payload: ChangeAdminPasswordPayload
) {
  return apiClient<ChangeAdminPasswordResponse>(
    "/admin/auth/password/change",
    {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }
  );
}