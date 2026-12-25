import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { compare } from "bcryptjs";

import prisma from "@/lib/prisma";
import { AdminStatus } from "@/generated/prisma/client";

const COOKIE_NAME = "nikos_admin_session";

const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;
// Bcrypt work for missing or inactive accounts; this does not authenticate anyone.
const DUMMY_LOGIN_HASH = "$2b$12$xa1i4moaf5bXNR.SjggTouSkl1asjZEi/42ZjWYjJ8DR6lxaTiPDK";

function getSessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret) {
    throw new Error(
      "ADMIN_SESSION_SECRET is missing from environment variables."
    );
  }

  return new TextEncoder().encode(secret);
}

export type AdminSessionPayload = {
  adminId: string;
  username: string;
  email: string;
  role: string;
};

export async function verifyAdminCredentials(
  usernameOrEmail: string,
  password: string
) {
  const login = usernameOrEmail.trim();

  if (!login || !password) {
    return null;
  }

  const admin = await prisma.adminUser.findFirst({
    where: {
      OR: [
        {
          username: {
            equals: login,
            mode: "insensitive",
          },
        },
        {
          email: {
            equals: login,
            mode: "insensitive",
          },
        },
      ],
    },
  });

  if (!admin || admin.status !== AdminStatus.ACTIVE) {
    await compare(password, DUMMY_LOGIN_HASH);
    return null;
  }

  const passwordValid = await compare(
    password,
    admin.passwordHash
  );

  if (!passwordValid) {
    return null;
  }

  await prisma.adminUser.update({
    where: {
      id: admin.id,
    },
    data: {
      lastLoginAt: new Date(),
    },
  });

  return admin;
}

export async function createAdminSession(
  payload: AdminSessionPayload
) {
  const token = await new SignJWT({
    adminId: payload.adminId,
    username: payload.username,
    email: payload.email,
    role: payload.role,
  })
    .setProtectedHeader({
      alg: "HS256",
    })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSessionSecret());

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();

  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      getSessionSecret()
    );

    if (
      typeof payload.adminId !== "string" ||
      typeof payload.username !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    return {
      adminId: payload.adminId,
      username: payload.username,
      email: payload.email,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function getCurrentAdmin() {
  const session = await getAdminSession();

  if (!session) {
    return null;
  }

  const admin = await prisma.adminUser.findUnique({
    where: {
      id: session.adminId,
    },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      role: true,
      status: true,
      avatarUrl: true,
      lastLoginAt: true,
    },
  });

  if (!admin || admin.status !== AdminStatus.ACTIVE) {
    return null;
  }

  return admin;
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}
