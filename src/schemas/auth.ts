// schemas/auth.schema.ts
import { z } from "zod";

// Schema untuk register
export const registerSchema = z.object({
  email: z
    .string({ message: "Email harus diisi" })
    .email("Format email tidak valid")
    .min(1, "Email tidak boleh kosong"),
  
  password: z
    .string({ message: "Password harus diisi" })
    .min(8, "Password minimal 8 karakter")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password harus mengandung huruf besar, kecil, dan angka"
    ),
  name: z
    .string()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  username: z
    .string()
    .min(4, "Nama minimal 4 karakter")
    .max(100, "Nama maksimal 100 karakter")
});

// Schema untuk login
export const loginSchema = z.object({
  username: z
    .string({ message: "Email harus diisi" }),    
  password: z
    .string({ message: "Password harus diisi" })
    .min(1, "Password tidak boleh kosong")
});

// Schema untuk update profile
export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter")
    .optional(),
    
  phone: z
    .string()
    .regex(/^[\+]?[1-9][\d]{0,15}$/, "Format nomor telepon tidak valid")
    .optional(),
    
  bio: z
    .string()
    .max(500, "Bio maksimal 500 karakter")
    .optional(),
    
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid (YYYY-MM-DD)")
    .optional(),
    
  gender: z
    .enum(["male", "female", "other"], { message: "Gender harus male, female, atau other" })
    .optional()
}).refine((data) => {
  // Validasi tambahan: jika phone diisi, harus valid
  if (data.phone && data.phone.length > 0) {
    return /^[\+]?[1-9][\d]{7,15}$/.test(data.phone);
  }
  return true;
}, {
  message: "Nomor telepon harus memiliki 8-16 digit",
  path: ["phone"]
});

// Schema untuk change password
export const changePasswordSchema = z.object({
  currentPassword: z
    .string({ message: "Password lama harus diisi" })
    .min(1, "Password lama tidak boleh kosong"),
    
  newPassword: z
    .string({ message: "Password baru harus diisi" })
    .min(8, "Password baru minimal 8 karakter")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password baru harus mengandung huruf besar, kecil, dan angka"
    ),
    
  confirmNewPassword: z
    .string({ message: "Konfirmasi password baru harus diisi" })
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "Password baru dan konfirmasi tidak sama",
  path: ["confirmNewPassword"],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: "Password baru harus berbeda dari password lama",
  path: ["newPassword"],
});

// Schema untuk forgot password
export const forgotPasswordSchema = z.object({
  email: z
    .string({ message: "Email harus diisi" })
    .email("Format email tidak valid")
});

// Schema untuk reset password
export const resetPasswordSchema = z.object({
  token: z
    .string({ message: "Token reset harus diisi" })
    .min(1, "Token tidak boleh kosong"),
    
  newPassword: z
    .string({ message: "Password baru harus diisi" })
    .min(8, "Password baru minimal 8 karakter")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password baru harus mengandung huruf besar, kecil, dan angka"
    ),
    
  confirmNewPassword: z
    .string({ message: "Konfirmasi password baru harus diisi" })
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "Password baru dan konfirmasi tidak sama",
  path: ["confirmNewPassword"],
});

// Schema untuk query parameters
export const paginationSchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => val ? parseInt(val, 10) : 1)
    .refine((val) => val >= 1, "Page harus >= 1"),
    
  limit: z
    .string()
    .optional()
    .transform((val) => val ? parseInt(val, 10) : 10)
    .refine((val) => val >= 1 && val <= 100, "Limit harus antara 1-100"),
    
  search: z
    .string()
    .optional()
    .transform((val) => val?.trim())
});


// Type inference dari schema
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type PaginationQuery = z.infer<typeof paginationSchema>;