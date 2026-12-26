import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { MongoClient, ObjectId } from "mongodb";
import { z } from "zod";
import { auth } from "@/lib/auth";

const createManagerSchema = z.object({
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

export async function POST(request: Request) {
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
    const parsed = createManagerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: parsed.error.issues[0]?.message || "Invalid input fields",
          },
        },
        { status: 400 }
      );
    }

    const { name, businessName, phone } = parsed.data;
    const email = parsed.data.email.toLowerCase();
    const password = parsed.data.password?.trim() || "";

    const existing = await db.collection("user").findOne({ email });

    if (existing) {
      // Promote existing account to manager without altering their password
      await db.collection("user").updateOne(
        { _id: existing._id },
        {
          $set: {
            role: "manager",
            accountStatus: "active",
            businessName,
            phone: phone || existing.phone || "",
            updatedAt: new Date(),
          },
        }
      );

      return NextResponse.json({
        success: true,
        data: {
          mode: "promoted",
          email,
          name: existing.name,
          role: "manager",
          businessName,
        },
      });
    }

    // Creating a brand-new manager account requires a password
    if (password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message:
              "Password (minimum 8 characters) is required when creating a new manager account.",
          },
        },
        { status: 400 }
      );
    }

    // Use BetterAuth's own signUpEmail to securely hash the password & create `account`
    await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        phone,
      },
    } as Parameters<typeof auth.api.signUpEmail>[0]);

    // Immediately promote the newly created account to manager with business profile
    await db.collection("user").updateOne(
      { email },
      {
        $set: {
          role: "manager",
          accountStatus: "active",
          businessName,
          phone,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          mode: "created",
          email,
          name,
          role: "manager",
          businessName,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create manager error:", err);
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            err instanceof Error
              ? err.message
              : "Could not create manager account",
        },
      },
      { status: 500 }
    );
  }
}
