import { getContext } from "telefunc";
import type { PrismaClient } from "../../generated/prisma/client";
import { badRequestError, notFoundError, unauthorizedError } from "../../lib/app-error";
import { hashAdminPassword, verifyAdminPassword } from "./crypto";
import { buildTotpSetup, verifyTotpCode } from "./totp";

export function assertAdminAccess() {
  const context = getContext<{ session?: { user?: { role?: string } } }>();

  if (context.session?.user?.role !== "admin") {
    throw unauthorizedError();
  }

  return true;
}

export function getAdminContext() {
  const context = getContext<{
    prisma: PrismaClient;
    session?: { user?: { id?: string; username?: string; role?: string } };
  }>();

  if (context.session?.user?.role !== "admin") {
    throw unauthorizedError();
  }

  return context;
}

export async function getAdminSecuritySettings() {
  const context = getAdminContext();
  const adminId = Number(context.session?.user?.id);
  if (!Number.isFinite(adminId)) {
    throw unauthorizedError();
  }

  const admin = await context.prisma.admin.findUnique({
    where: { id: adminId },
    select: {
      username: true,
      status: true,
      twoFactorEnabled: true,
      twoFactorEnabledAt: true,
    },
  });

  if (!admin || admin.status !== "ACTIVE") {
    throw notFoundError("Admin tidak ditemukan atau sudah dinonaktifkan", "ADMIN_NOT_AVAILABLE");
  }

  return {
    username: admin.username,
    twoFactorEnabled: admin.twoFactorEnabled,
    twoFactorEnabledAt: admin.twoFactorEnabledAt?.toISOString() ?? null,
  };
}

export async function createAdminTwoFactorSetup() {
  const context = getAdminContext();
  const adminId = Number(context.session?.user?.id);
  if (!Number.isFinite(adminId)) {
    throw unauthorizedError();
  }

  const admin = await context.prisma.admin.findUnique({
    where: { id: adminId },
    select: {
      username: true,
      status: true,
      twoFactorEnabled: true,
    },
  });

  if (!admin || admin.status !== "ACTIVE") {
    throw notFoundError("Admin tidak ditemukan atau sudah dinonaktifkan", "ADMIN_NOT_AVAILABLE");
  }

  if (admin.twoFactorEnabled) {
    throw badRequestError("Autentikasi dua faktor sudah aktif", "TWO_FACTOR_ALREADY_ENABLED");
  }

  return buildTotpSetup(admin.username);
}

export async function enableAdminTwoFactor(input: { secret: string; code: string }) {
  const context = getAdminContext();
  const adminId = Number(context.session?.user?.id);
  if (!Number.isFinite(adminId)) {
    throw unauthorizedError();
  }

  const admin = await context.prisma.admin.findUnique({
    where: { id: adminId },
    select: {
      status: true,
      twoFactorEnabled: true,
    },
  });

  if (!admin || admin.status !== "ACTIVE") {
    throw notFoundError("Admin tidak ditemukan atau sudah dinonaktifkan", "ADMIN_NOT_AVAILABLE");
  }

  if (admin.twoFactorEnabled) {
    throw badRequestError("Autentikasi dua faktor sudah aktif", "TWO_FACTOR_ALREADY_ENABLED");
  }

  const secret = input.secret.trim().replace(/\s+/g, "").toUpperCase();
  const valid = await verifyTotpCode({ secret, code: input.code });
  if (!valid) {
    throw badRequestError("Kode verifikasi salah, pastikan waktu autentikator sinkron lalu coba lagi", "TWO_FACTOR_CODE_INVALID");
  }

  const updated = await context.prisma.admin.update({
    where: { id: adminId },
    data: {
      twoFactorEnabled: true,
      twoFactorSecret: secret,
      twoFactorEnabledAt: new Date(),
    },
    select: {
      twoFactorEnabled: true,
      twoFactorEnabledAt: true,
    },
  });

  await logAdminOperation(
    {
      action: "ENABLE_ADMIN_TWO_FACTOR",
      targetType: "Admin",
      targetId: String(adminId),
      detail: "twoFactorEnabled",
    },
    {
      prisma: context.prisma,
      adminId,
    },
  );

  return {
    twoFactorEnabled: updated.twoFactorEnabled,
    twoFactorEnabledAt: updated.twoFactorEnabledAt?.toISOString() ?? null,
  };
}

export async function disableAdminTwoFactor(input: { currentPassword: string; code?: string }) {
  const context = getAdminContext();
  const adminId = Number(context.session?.user?.id);
  if (!Number.isFinite(adminId)) {
    throw unauthorizedError();
  }

  const admin = await context.prisma.admin.findUnique({
    where: { id: adminId },
  });

  if (!admin || admin.status !== "ACTIVE") {
    throw notFoundError("Admin tidak ditemukan atau sudah dinonaktifkan", "ADMIN_NOT_AVAILABLE");
  }

  if (!admin.twoFactorEnabled || !admin.twoFactorSecret) {
    throw badRequestError("Autentikasi dua faktor belum aktif", "TWO_FACTOR_NOT_ENABLED");
  }

  const passwordValid = await verifyAdminPassword(input.currentPassword || "", admin.passwordHash);
  if (!passwordValid) {
    throw badRequestError("Kata sandi saat ini salah", "CURRENT_PASSWORD_INVALID");
  }

  const codeValid = await verifyTotpCode({ secret: admin.twoFactorSecret, code: input.code ?? "" });
  if (!codeValid) {
    throw badRequestError("Kode verifikasi salah", "TWO_FACTOR_CODE_INVALID");
  }

  await context.prisma.admin.update({
    where: { id: adminId },
    data: {
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorEnabledAt: null,
    },
  });

  await logAdminOperation(
    {
      action: "DISABLE_ADMIN_TWO_FACTOR",
      targetType: "Admin",
      targetId: String(adminId),
      detail: "twoFactorDisabled",
    },
    {
      prisma: context.prisma,
      adminId,
    },
  );

  return {
    twoFactorEnabled: false,
    twoFactorEnabledAt: null,
  };
}

export async function updateAdminProfile(input: {
  nickname?: string;
  email?: string;
  currentPassword?: string;
  newPassword?: string;
}) {
  const context = getAdminContext();
  const adminId = Number(context.session?.user?.id);
  if (!Number.isFinite(adminId)) {
    throw unauthorizedError();
  }

  const admin = await context.prisma.admin.findUnique({
    where: { id: adminId },
  });

  if (!admin || admin.status !== "ACTIVE") {
    throw notFoundError("Admin tidak ditemukan atau sudah dinonaktifkan", "ADMIN_NOT_AVAILABLE");
  }

  const updateData: { nickname?: string | null; email?: string | null; passwordHash?: string } = {};

  if (typeof input.nickname === "string") {
    const nickname = input.nickname.trim();
    if (nickname.length > 50) {
      throw badRequestError("Nama panggilan maksimal 50 karakter", "NICKNAME_TOO_LONG");
    }
    updateData.nickname = nickname ? nickname : null;
  }

  if (typeof input.email === "string") {
    const email = input.email.trim();
    if (email && email.length > 100) {
      throw badRequestError("Email maksimal 100 karakter", "EMAIL_TOO_LONG");
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      throw badRequestError("Format email tidak valid", "EMAIL_INVALID");
    }
    updateData.email = email ? email : null;
  }

  const wantsPasswordChange = Boolean(input.currentPassword || input.newPassword);
  if (wantsPasswordChange) {
    const currentPassword = input.currentPassword ?? "";
    const newPassword = input.newPassword ?? "";

    if (!currentPassword || !newPassword) {
      throw badRequestError("Untuk mengubah kata sandi, isi kata sandi saat ini dan kata sandi baru", "PASSWORD_INPUT_INCOMPLETE");
    }

    if (newPassword.length < 8) {
      throw badRequestError("Kata sandi baru minimal 8 karakter", "PASSWORD_TOO_SHORT");
    }

    const currentValid = await verifyAdminPassword(currentPassword, admin.passwordHash);
    if (!currentValid) {
      throw badRequestError("Kata sandi saat ini salah", "CURRENT_PASSWORD_INVALID");
    }

    const newHash = await hashAdminPassword(newPassword);
    const newSameAsOld = await verifyAdminPassword(newPassword, admin.passwordHash);
    if (newSameAsOld) {
      throw badRequestError("Kata sandi baru tidak boleh sama dengan yang saat ini", "PASSWORD_UNCHANGED");
    }

    updateData.passwordHash = newHash;
  }

  if (!Object.keys(updateData).length) {
    return {
      username: admin.username,
      nickname: admin.nickname ?? null,
      email: admin.email ?? null,
      passwordUpdated: false,
    };
  }

  const updated = await context.prisma.admin.update({
    where: { id: adminId },
    data: updateData,
  });

  const changed = Object.keys(updateData).sort().join(",");
  await logAdminOperation(
    {
      action: "UPDATE_ADMIN_PROFILE",
      targetType: "Admin",
      targetId: String(adminId),
      detail: changed,
    },
    {
      prisma: context.prisma,
      adminId,
    },
  );

  return {
    username: updated.username,
    nickname: updated.nickname ?? null,
    email: updated.email ?? null,
    passwordUpdated: Boolean(updateData.passwordHash),
  };
}

export async function logAdminOperation(input: {
  action: string;
  targetType: string;
  targetId?: string;
  detail?: string;
}, options?: { prisma: PrismaClient; adminId: number }) {
  const context = options ? null : getAdminContext();
  const prisma = options?.prisma ?? context!.prisma;
  const adminId = options?.adminId ?? Number(context?.session?.user?.id);

  if (!Number.isFinite(adminId) || adminId <= 0) {
    return;
  }

  await prisma.adminOperationLog.create({
    data: {
      adminId,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      detail: input.detail,
    },
  });
}
