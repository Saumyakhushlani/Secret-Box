import { NextResponse } from "next/server";
import { getUserViaToken } from "@/helper/getUserViaToken";
import { dbConnect } from "@/dbconfig/dbconnect";
import { User } from "@/models/userModels";
import mongoose from "mongoose";

dbConnect();

export async function GET(request){
    try {
        let userId = await getUserViaToken()

        console.log(userId)
        const messages = await User.aggregate(
          [{
            $match: {
              _id: new mongoose.Types.ObjectId(userId),
            },
          },
          {
            $unwind: "$nglResponse",
          },
          {
            $sort: {
              "nglResponse.createdAt": -1,
            },
          },
          {
            $project: {
              nglResponse: 1,
            },
          }]
        );

        return NextResponse.json({response: messages}, {status: 200})

    } catch (error) {
        console.log("Something went wrong", error)
        return NextResponse.json({error: error},{status: 500})
    }
}

export async function DELETE(request) {
    try {
        await dbConnect();
        const userId = await getUserViaToken();
        const body = await request.json().catch(() => ({}));

        if (body.all === true) {
            const user = await User.findByIdAndUpdate(
                userId,
                { $set: { nglResponse: [] } },
                { new: true }
            ).select("_id");
            if (!user) {
                return NextResponse.json({ error: "User not found" }, { status: 404 });
            }
            return NextResponse.json({ deletedAll: true }, { status: 200 });
        }

        if (!Array.isArray(body.ids) || body.ids.length === 0) {
            return NextResponse.json({ error: "No response IDs provided" }, { status: 400 });
        }

        if (!body.ids.every((id) => typeof id === "string" && mongoose.Types.ObjectId.isValid(id))) {
            return NextResponse.json({ error: "Invalid response ID" }, { status: 400 });
        }

        const objectIds = body.ids.map((id) => new mongoose.Types.ObjectId(id));
        const user = await User.findByIdAndUpdate(
            userId,
            { $pull: { nglResponse: { _id: { $in: objectIds } } } },
            { new: true }
        ).select("_id");

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json({ deletedIds: body.ids }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: error.message || "Failed to delete responses" }, { status: 500 });
    }
}