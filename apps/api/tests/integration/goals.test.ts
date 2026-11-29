import {
    afterAll,
    beforeAll,
    describe,
    expect,
    test,
} from "bun:test";

import { randomUUID } from "node:crypto";
import { z } from "zod";

if (
    !process.env.DATABASE_URL ||
    new URL(process.env.DATABASE_URL).pathname !== "/ritmo_test"
) {
    throw new Error(
        "Integration tests must use the ritmo_test database.",
    );
}

const { app } = await import("../../src/app");
const { db, client } = await import("../../src/db");
const { user } = await import("../../src/db/schema");
const { inArray } = await import("drizzle-orm");

const BASE_URL = "http://localhost:3334";
const ORIGIN = "http://localhost:5173";

const createdUserIds: string[] = [];

let cookieA: string;
let cookieB: string;

const userResponseSchema = z.object({
    user: z.object({
        id: z.string(),
    }),
});

const goalSchema = z.object({
    id: z.string().uuid(),
    title: z.string(),
    target: z.number(),
});

const goalResponseSchema = z.object({
    goal: goalSchema,
});

const goalsResponseSchema = z.object({
    goals: z.array(goalSchema),
});

const completionResponseSchema = z.object({
    completion: z.object({
        id: z.string().uuid(),
    }),
});

async function request(
    path: string,
    method = "GET",
    cookie?: string,
    body?: unknown,
) {
    const headers = new Headers({
        Origin: ORIGIN,
    });

    if (cookie) {
        headers.set("Cookie", cookie);
    }

    if (body !== undefined) {
        headers.set("Content-Type", "application/json");
    }

    return app.request(`${BASE_URL}${path}`, {
        method,
        headers,
        body:
            body !== undefined
                ? JSON.stringify(body)
                : undefined,
    });
}

async function createTestUser() {
    const response = await request(
        "/api/auth/sign-up/email",
        "POST",
        undefined,
        {
            name: "Integration Test",
            email: `${randomUUID()}@ritmo.test`,
            password: "IntegrationTest123!",
        },
    );

    expect(response.ok).toBe(true);

    const data = userResponseSchema.parse(
        await response.json(),
    );

    createdUserIds.push(data.user.id);

    const cookies = response.headers
        .getSetCookie()
        .map((cookie) => cookie.split(";")[0])
        .join("; ");

    expect(cookies.length).toBeGreaterThan(0);

    return cookies;
}

async function createTestGoal(
    cookie: string,
    title = `Goal ${randomUUID()}`,
    target = 3,
) {
    const response = await request(
        "/api/goals",
        "POST",
        cookie,
        { title, target },
    );

    expect(response.status).toBe(201);

    const data = goalResponseSchema.parse(
        await response.json(),
    );

    return data.goal;
}

beforeAll(async () => {
    cookieA = await createTestUser();
    cookieB = await createTestUser();
});

afterAll(async () => {
    try {
        if (createdUserIds.length > 0) {
            await db
                .delete(user)
                .where(inArray(user.id, createdUserIds));
        }
    } finally {
        await client.end();
    }
});

describe("Goals API", () => {
    test("rejects unauthenticated requests", async () => {
        const response = await request("/api/goals");

        expect(response.status).toBe(401);
    });

    test("creates a goal", async () => {
        const goal = await createTestGoal(cookieA);

        expect(goal.target).toBe(3);
        expect(goal.id).toBeDefined();
    });

    test("rejects invalid weekly targets", async () => {
        const response = await request(
            "/api/goals",
            "POST",
            cookieA,
            {
                title: "Invalid goal",
                target: 8,
            },
        );

        expect(response.status).toBe(400);
    });

    test("rejects duplicate goal names", async () => {
        const title = `Duplicate ${randomUUID()}`;

        await createTestGoal(cookieA, title);

        const response = await request(
            "/api/goals",
            "POST",
            cookieA,
            {
                title: title.toUpperCase(),
                target: 3,
            },
        );

        expect(response.status).toBe(409);
    });

    test("isolates goals between users", async () => {
        const goal = await createTestGoal(cookieA);

        const response = await request(
            "/api/goals",
            "GET",
            cookieB,
        );

        expect(response.status).toBe(200);

        const data = goalsResponseSchema.parse(
            await response.json(),
        );

        expect(
            data.goals.some((item) => item.id === goal.id),
        ).toBe(false);
    });

    test("prevents editing another user's goal", async () => {
        const goal = await createTestGoal(cookieA);

        const response = await request(
            `/api/goals/${goal.id}`,
            "PATCH",
            cookieB,
            { target: 7 },
        );

        expect(response.status).toBe(404);
    });

    test("prevents deleting another user's goal", async () => {
        const goal = await createTestGoal(cookieA);

        const response = await request(
            `/api/goals/${goal.id}`,
            "DELETE",
            cookieB,
        );

        expect(response.status).toBe(404);
    });
});

describe("Completions API", () => {
    test("prevents concurrent duplicate completions", async () => {
        const goal = await createTestGoal(cookieA);

        const responses = await Promise.all([
            request(
                `/api/completions/${goal.id}`,
                "POST",
                cookieA,
            ),
            request(
                `/api/completions/${goal.id}`,
                "POST",
                cookieA,
            ),
        ]);

        const statuses = responses
            .map((response) => response.status)
            .sort((a, b) => a - b);

        expect(statuses).toEqual([201, 409]);
    });

    test("prevents completing another user's goal", async () => {
        const goal = await createTestGoal(cookieA);

        const response = await request(
            `/api/completions/${goal.id}`,
            "POST",
            cookieB,
        );

        expect(response.status).toBe(404);
    });

    test("allows completing again after undo", async () => {
        const goal = await createTestGoal(cookieA);

        const first = await request(
            `/api/completions/${goal.id}`,
            "POST",
            cookieA,
        );

        expect(first.status).toBe(201);

        const data = completionResponseSchema.parse(
            await first.json(),
        );

        const undo = await request(
            `/api/completions/${data.completion.id}`,
            "DELETE",
            cookieA,
        );

        expect(undo.status).toBe(200);

        const second = await request(
            `/api/completions/${goal.id}`,
            "POST",
            cookieA,
        );

        expect(second.status).toBe(201);
    });
});