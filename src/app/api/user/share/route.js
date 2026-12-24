import crypto from "crypto";
import { NextResponse } from "next/server";
import { dbConnect } from "@/dbconfig/dbconnect";
import { getUserViaToken } from "@/helper/getUserViaToken";
import { User } from "@/models/userModels";

export async function GET() {
  try {
    await dbConnect();
    const userId = await getUserViaToken();
    const user = await User.findById(userId).select("publicShareId").lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(
      { publicShareId: user.publicShareId || null },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unauthorized" },
      { status: 401 }
    );
  }
}

export async function POST() {
  try {
    await dbConnect();
    const userId = await getUserViaToken();
    const user = await User.findById(userId).select("publicShareId");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.publicShareId) {
      user.publicShareId = crypto.randomBytes(12).toString("hex");
      await user.save();
    }

    return NextResponse.json(
      { publicShareId: user.publicShareId },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to create share link" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    await dbConnect();
    const userId = await getUserViaToken();
    // Unset only the share token so all messages and the user remain intact.
    const user = await User.findByIdAndUpdate(
      userId,
      { $unset: { publicShareId: 1 } },
      { new: true }
    ).select("_id");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ publicShareId: null }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to revoke share link" },
      { status: 500 }
    );
  }
}
