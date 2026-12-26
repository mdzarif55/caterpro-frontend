import { hashPassword } from "better-auth/crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { MongoClient, ObjectId } from "mongodb";
import { z } from "zod";
import { auth } from "@/lib/auth";

const updateManagerSchema = z.object({
  id: z.string().min(1, "Manager ID is required"),
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Valid email is required").max(150),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .optional()
    .or(z.literal("")),
  businessName: z.string().trim().min(2, "Business name is required").max(120),
  phone: z.string().trim().max(30).optional().default(""),
  businessAddress: z.string().trim().max(300).optional().default(""),
  accountStatus: z.enum(["active", "inactive", "suspended"]).optional().default("active"),
});

async function getDb() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/caterpro";
  const dbName = process.env.MONGODB_DB_NAME || "caterpro";
  const g = globalThis as unknown as { _caterproAdminMongo?: MongoClient };
  if (!g._caterproAdminMongo) {
    g._caterproAdminMongo = new MongoClient(uri);
    await g._caterproAdminMongo.connect();
  }
  return g._caterproAdminMongo.db(dbName);
}

export async function PATCH(request: Request) {
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { message: "Authentication required" } },
        { status: 401 }
      );
    }

    const db = await getDb();
    const callerId = session.user.id;
    const caller = await db.collection("user").findOne({
      $or: [
        { id: callerId },
        ...(ObjectId.isValid(callerId) ? [{ _id: new ObjectId(callerId) }] : []),
      ],
    });

    if (!caller || caller.role !== "admin") {
      return NextResponse.json(
        { success: false, error: { message: "Admin access required" } },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = updateManagerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { message: parsed.error.issues[0]?.message || "Invalid input" },
        },
        { status: 400 }
      );
    }

    const { id, name, businessName, phone, businessAddress, accountStatus } = parsed.data;
    const newEmail = parsed.data.email.toLowerCase();
    const newPassword = parsed.data.password?.trim() || "";

    const targetQuery = {
      $or: [{ id }, ...(ObjectId.isValid(id) ? [{ _id: new ObjectId(id) }] : [])],
    };
    const target = await db.collection("user").findOne(targetQuery);
    if (!target) {
      return NextResponse.json(
        { success: false, error: { message: "Manager account not found" } },
        { status: 404 }
      );
    }

    // Ensure new email is not taken by another user
    if (newEmail !== String(target.email).toLowerCase()) {
      const conflict = await db.collection("user").findOne({
        email: newEmail,
        _id: { $ne: target._id },
      });
      if (conflict) {
        return NextResponse.json(
          { success: false, error: { message: "That email is already in use by another account." } },
          { status: 409 }
        );
      }
    }

    const now = new Date();
    const userIdStr = target.id ? String(target.id) : String(target._id);

    await db.collection("user").updateOne(
      { _id: target._id },
      {
        $set: {
          name,
          email: newEmail,
          businessName,
          phone,
          businessAddress,
          accountStatus,
          updatedAt: now,
        },
      }
    );

    // If admin provided a new password, hash it with BetterAuth and upsert credential account
    if (newPassword.length > 0) {
      const hashedPassword = await hashPassword(newPassword);
      const realId = String(target._id);
      const userIdCandidates = [
        target._id,
        userIdStr,
        ...(ObjectId.isValid(userIdStr) ? [new ObjectId(userIdStr)] : []),
      ];

      const existingAccount = await db.collection("account").findOne({
        providerId: "credential",
        userId: { $in: userIdCandidates },
      });

      if (existingAccount) {
        await db.collection("account").updateOne(
          { _id: existingAccount._id },
          {
            $set: {
              accountId: realId,
              password: hashedPassword,
              updatedAt: now,
            },
          }
        );
      } else {
        await db.collection("account").insertOne({
          accountId: realId,
          providerId: "credential",
          userId: target._id,
          password: hashedPassword,
          createdAt: now,
          updatedAt: now,
        });
      }

      // Invalidate active sessions after password reset
      await db.collection("session").deleteMany({
        userId: { $in: userIdCandidates },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: userIdStr,
        name,
        email: newEmail,
        businessName,
        accountStatus,
        passwordUpdated: newPassword.length > 0,
      },
    });
  } catch (err) {
    console.error("Update manager error:", err);
    return NextResponse.json(
      {
        success: false,
        error: {
          message: err instanceof Error ? err.message : "Could not update manager",
        },
      },
      { status: 500 }
    );
  }
}
