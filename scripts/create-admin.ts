import "dotenv/config"; // only so Prisma can read DATABASE_URL
import bcrypt from "bcryptjs";
import { db } from "../src/lib/prisma";

async function upsertUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    role: string;
}) {
    const existing = await db.orm.public.User.where({
        email: input.email,
    }).first();

    if (existing) {
        const updated = await db.orm.public.User.where({
            id: existing.id,
        }).update({
            name: input.name,
            passwordHash: input.passwordHash,
            role: input.role,
        });
        return updated ?? existing;
    }

    return await db.orm.public.User.create(input);
}

async function main() {
    const passwordHash = await bcrypt.hash("12345678", 12);

    const admin = await upsertUser({
        name: "Logharitm Admin",
        email: "admin@logharitm.edu",
        passwordHash,
        role: "ADMIN",
    });

    // The student is linked to this parent
    const parent = await upsertUser({
        name: "Saado Al-Sakkaf",
        email: "parent@logharitm.edu",
        passwordHash,
        role: "PARENT",
    });

    const student = await upsertUser({
        name: "Obaida Saado Al-Sakkaf",
        email: "student@logharitm.edu",
        passwordHash,
        role: "STUDENT",
    });

    const existingLink = await db.orm.public.ParentStudent.where({
        parentId: parent.id,
        studentId: student.id,
    }).first();

    if (!existingLink) {
        await db.orm.public.ParentStudent.create({
            parentId: parent.id,
            studentId: student.id,
        });
    }

    const title = "Memory & Variables in JavaScript / C++";
    const course =
        (await db.orm.public.Course.where({ title }).first()) ??
        (await db.orm.public.Course.create({
            title,
            description:
                "Visual guide to addresses, names, values, arrays, and block scope.",
        }));

    console.log(`Admin: ${admin.email}`);
    console.log(`Parent: ${parent.email}`);
    console.log(`Student: ${student.email}`);
    console.log(`Course: ${course.title}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => db.close());
