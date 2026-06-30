"use server"

import { auth, signOut } from "@/auth"
import { prisma } from "@/server/db"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"

/* ─── Schemas ────────────────────────────────────────────────── */

const updateProfileSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  bio: z.string().max(500).optional(),
  email: z.string().email().optional(),
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
})

/* ─── Actions ────────────────────────────────────────────────── */

export async function updateProfile(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: "Unauthorized" }
  }

  const raw: Record<string, string | undefined> = {}
  for (const key of ["name", "bio", "email"]) {
    const val = formData.get(key)
    if (val && typeof val === "string") raw[key] = val
  }

  const parsed = updateProfileSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: "Invalid input", details: parsed.error.flatten() }
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: parsed.data,
    select: { id: true, name: true, email: true, bio: true, image: true },
  })

  revalidatePath("/settings")

  return { success: true, user }
}

export async function changePassword(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: "Unauthorized" }
  }

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
  })
  if (!parsed.success) {
    return { error: "Invalid input", details: parsed.error.flatten() }
  }

  const { currentPassword, newPassword } = parsed.data

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user || !user.passwordHash) {
    return { error: "Password login not enabled for this account" }
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash)
  if (!valid) {
    return { error: "Current password is incorrect" }
  }

  const passwordHash = await bcrypt.hash(newPassword, 12)
  await prisma.user.update({
    where: { id: session.user.id },
    data: { passwordHash },
  })

  return { success: true }
}

export async function deleteAccount() {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: "Unauthorized" }
  }

  await prisma.user.delete({ where: { id: session.user.id } })

  await signOut({ redirect: false })

  revalidatePath("/")

  return { success: true, redirect: "/" }
}
