import { prisma } from "../lib/prisma.js";
import bcrypt from "bcrypt";
import { faker } from "@faker-js/faker";
async function main() {
    console.log("User seeding started...");
    await prisma.user.create({
        data: {
            name: "Alice",
            username: "alice",
            bio: "Alice's Bio",
            password: await bcrypt.hash("password", 10),
        },
    });
    await prisma.user.create({
        data: {
            name: "Bob",
            username: "bob",
            bio: "Bob's Bio",
            password: await bcrypt.hash("password", 10),
        },
    });
    for (let i = 0; i < 3; i++) {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        await prisma.user.create({
            data: {
                name: `${firstName} ${lastName}`,
                username: `${firstName.toLowerCase()}${lastName.toLowerCase()}`,
                bio: faker.person.bio(),
                password: await bcrypt.hash("password", 10),
            },
        });
    }
    console.log("User seeding done. \n");
    console.log("Post seeding started...");
    for (let i = 0; i < 20; i++) {
        await prisma.post.create({
            data: {
                content: faker.lorem.paragraph(),
                userId: faker.number.int({ min: 1, max: 5 }),
            },
        });
    }
    console.log("Post seeding done. \n");
    console.log("Comment seeding started...");
    for (let i = 0; i < 40; i++) {
        await prisma.comment.create({
            data: {
                content: faker.lorem.paragraph(),
                postId: faker.number.int({ min: 1, max: 20 }),
                userId: faker.number.int({ min: 1, max: 5 }),
            },
        });
    }
    console.log("Comment seeding done. \n");
    console.log("Like seeding started...");
    const likeKeys = new Set();
    while (likeKeys.size < 50) {
        const postId = faker.number.int({ min: 1, max: 20 });
        const userId = faker.number.int({ min: 1, max: 5 });
        const key = `${postId}:${userId}`;
        if (likeKeys.has(key)) {
            continue;
        }
        likeKeys.add(key);
        await prisma.like.create({
            data: {
                postId,
                userId,
            },
        });
    }
    console.log("Like seeding done. \n");
}
main();
//# sourceMappingURL=main.js.map