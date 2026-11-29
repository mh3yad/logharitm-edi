import "dotenv/config";
import { db } from "../src/lib/prisma";

async function main() {
    const admin = await db.orm.public.User.create({
        name: "Admin",
        email: "admin@logharitm.tech",
        passwordHash: "$2b$12$T2D5Sy2jl.sNqnY9K9/P4uKfPqgoXIPyronbmLfpZfHU5Gwa52EES",
        role: "ADMIN",
    });

    console.log("Admin created:", admin.email);
}

main().catch(console.error);