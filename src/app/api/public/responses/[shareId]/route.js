import { NextResponse } from "next/server";
import { dbConnect } from "@/dbconfig/dbconnect";
import { User } from "@/models/userModels";

export async function GET(_request, { params }) {
  try {
    const { shareId } = await params;
    if (!shareId || typeof shareId !== "string") {
      return NextResponse.json({ error: "Invalid share link" }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findOne({ publicShareId: shareId })
      .select("nglResponse -_id")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }

    const responses = [...(user.nglResponse || [])]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((item) => ({
        id: item._id?.toString(),
        text: item.response,
        createdAt: item.createdAt,
      }));

    return NextResponse.json({ responses }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch responses" },
      { status: 500 }
    );
  }
}
