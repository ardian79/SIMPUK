import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createKioskSchema = z.object({
  code: z.string().trim().min(3, "Kode kios minimal 3 karakter.").toUpperCase(),
  name: z.string().trim().min(3, "Nama kios wajib diisi."),
  village: z.string().trim().min(2, "Desa wajib diisi."),
  district: z.string().trim().min(2, "Kecamatan wajib diisi."),
  address: z.string().trim().min(5, "Alamat lengkap wajib diisi."),
  createAccount: z.boolean().optional().default(false),
  accountName: z.string().trim().optional(),
  accountEmail: z.string().trim().email("Format email akun kios tidak valid.").optional().or(z.literal("")),
  accountPassword: z.string().min(6, "Kata sandi minimal 6 karakter.").optional().or(z.literal("")),
});

const updateKioskSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(3).optional(),
  village: z.string().trim().min(2).optional(),
  district: z.string().trim().min(2).optional(),
  address: z.string().trim().min(5).optional(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const [kiosks, fertilizers] = await Promise.all([
    prisma.kiosk.findMany({
      include: {
        stocks: {
          include: {
            fertilizer: { select: { id: true, code: true, name: true, unit: true } },
          },
          orderBy: { fertilizer: { code: "asc" } },
        },
        users: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.fertilizer.findMany({
      orderBy: { code: "asc" },
      select: { id: true, code: true, name: true, unit: true },
    }),
  ]);

  return NextResponse.json({ kiosks, fertilizers });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createKioskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data kios tidak valid." },
        { status: 400 }
      );
    }

    const {
      code,
      name,
      village,
      district,
      address,
      createAccount,
      accountName,
      accountEmail,
      accountPassword,
    } = parsed.data;

    if (createAccount) {
      if (!accountEmail || !accountPassword || accountPassword.length < 6) {
        return NextResponse.json(
          { error: "Email dan kata sandi (min. 6 karakter) wajib diisi untuk akun kios." },
          { status: 400 }
        );
      }
      const existingEmail = await prisma.user.findUnique({
        where: { email: accountEmail.toLowerCase() },
        select: { id: true },
      });
      if (existingEmail) {
        return NextResponse.json(
          { error: "Email akun kios sudah terdaftar." },
          { status: 409 }
        );
      }
    }

    const existingCode = await prisma.kiosk.findUnique({
      where: { code },
      select: { id: true },
    });
    if (existingCode) {
      return NextResponse.json(
        { error: `Kode kios ${code} sudah digunakan.` },
        { status: 409 }
      );
    }

    const passwordHash =
      createAccount && accountPassword
        ? await bcrypt.hash(accountPassword, 10)
        : null;

    const kiosk = await prisma.$transaction(async (tx) => {
      const created = await tx.kiosk.create({
        data: { code, name, village, district, address, isActive: true },
      });

      const fertilizers = await tx.fertilizer.findMany({ select: { id: true } });
      if (fertilizers.length > 0) {
        await tx.kioskStock.createMany({
          data: fertilizers.map((f) => ({
            kioskId: created.id,
            fertilizerId: f.id,
            currentQty: 0,
          })),
        });
      }

      if (createAccount && accountEmail && passwordHash) {
        await tx.user.create({
          data: {
            name: accountName?.trim() || `Pengelola ${name}`,
            email: accountEmail.toLowerCase(),
            passwordHash,
            role: UserRole.KIOS,
            kioskId: created.id,
          },
        });
      }

      return created;
    });

    return NextResponse.json({ kiosk }, { status: 201 });
  } catch (err) {
    console.error("Error creating kiosk:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan kios resmi." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updateKioskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pembaruan kios tidak valid." },
        { status: 400 }
      );
    }

    const { id, ...updateData } = parsed.data;
    const kiosk = await prisma.kiosk.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ kiosk });
  } catch (err) {
    console.error("Error updating kiosk:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui data kios." },
      { status: 500 }
    );
  }
}
