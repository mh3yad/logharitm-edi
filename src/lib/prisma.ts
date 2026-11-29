import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";

import type { Contract } from "../../prisma/schema.d";
import contractJson from "../../prisma/schema.json" with {
    type: "json",
};

const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
    contract,
    url: process.env.DATABASE_URL!,
});