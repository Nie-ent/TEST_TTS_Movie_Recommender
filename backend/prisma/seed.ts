/**
 * Seed Script - Populate database with sample data
 */

import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create sample movies
    const movies = await Promise.all([
        prisma.movie.upsert({
            where: { title: 'The Shawshank Redemption' },
            update: {},
            create: { title: 'The Shawshank Redemption', genre: 'Drama', year: 1994 },
        }),
        prisma.movie.upsert({
            where: { title: 'The Godfather' },
            update: {},
            create: { title: 'The Godfather', genre: 'Crime', year: 1972 },
        }),
        prisma.movie.upsert({
            where: { title: 'The Dark Knight' },
            update: {},
            create: { title: 'The Dark Knight', genre: 'Action', year: 2008 },
        }),
        prisma.movie.upsert({
            where: { title: 'Pulp Fiction' },
            update: {},
            create: { title: 'Pulp Fiction', genre: 'Crime', year: 1994 },
        }),
        prisma.movie.upsert({
            where: { title: 'Forrest Gump' },
            update: {},
            create: { title: 'Forrest Gump', genre: 'Drama', year: 1994 },
        }),
        prisma.movie.upsert({
            where: { title: 'Inception' },
            update: {},
            create: { title: 'Inception', genre: 'Sci-Fi', year: 2010 },
        }),
        prisma.movie.upsert({
            where: { title: 'The Matrix' },
            update: {},
            create: { title: 'The Matrix', genre: 'Sci-Fi', year: 1999 },
        }),
        prisma.movie.upsert({
            where: { title: 'Interstellar' },
            update: {},
            create: { title: 'Interstellar', genre: 'Sci-Fi', year: 2014 },
        }),
    ]);

    console.log(`✅ Created ${movies.length} movies`);

    // Create sample users with hashed passwords
    const hashedPassword = await argon2.hash('password123');

    const users = await Promise.all([
        prisma.user.upsert({
            where: { email: 'alice@example.com' },
            update: {},
            create: { email: 'alice@example.com', password: hashedPassword, name: 'Alice' },
        }),
        prisma.user.upsert({
            where: { email: 'bob@example.com' },
            update: {},
            create: { email: 'bob@example.com', password: hashedPassword, name: 'Bob' },
        }),
        prisma.user.upsert({
            where: { email: 'charlie@example.com' },
            update: {},
            create: { email: 'charlie@example.com', password: hashedPassword, name: 'Charlie' },
        }),
        prisma.user.upsert({
            where: { email: 'diana@example.com' },
            update: {},
            create: { email: 'diana@example.com', password: hashedPassword, name: 'Diana' },
        }),
        prisma.user.upsert({
            where: { email: 'eve@example.com' },
            update: {},
            create: { email: 'eve@example.com', password: hashedPassword, name: 'Eve' },
        }),
    ]);

    console.log(`✅ Created ${users.length} users (password: password123)`);

    // Create sample ratings
    const ratingsData = [
        // Alice: likes Drama & Sci-Fi
        { userId: users[0].id, movieId: movies[0].id, score: 5 }, // Shawshank
        { userId: users[0].id, movieId: movies[4].id, score: 4 }, // Forrest Gump
        { userId: users[0].id, movieId: movies[5].id, score: 5 }, // Inception
        { userId: users[0].id, movieId: movies[7].id, score: 4 }, // Interstellar

        // Bob: likes Action & Crime
        { userId: users[1].id, movieId: movies[1].id, score: 5 }, // Godfather
        { userId: users[1].id, movieId: movies[2].id, score: 5 }, // Dark Knight
        { userId: users[1].id, movieId: movies[3].id, score: 4 }, // Pulp Fiction
        { userId: users[1].id, movieId: movies[6].id, score: 3 }, // Matrix

        // Charlie: mixed preferences
        { userId: users[2].id, movieId: movies[0].id, score: 4 }, // Shawshank
        { userId: users[2].id, movieId: movies[2].id, score: 4 }, // Dark Knight
        { userId: users[2].id, movieId: movies[5].id, score: 5 }, // Inception
        { userId: users[2].id, movieId: movies[6].id, score: 5 }, // Matrix

        // Diana: likes Drama
        { userId: users[3].id, movieId: movies[0].id, score: 5 }, // Shawshank
        { userId: users[3].id, movieId: movies[4].id, score: 5 }, // Forrest Gump
        { userId: users[3].id, movieId: movies[1].id, score: 3 }, // Godfather

        // Eve: likes Sci-Fi & Action
        { userId: users[4].id, movieId: movies[5].id, score: 5 }, // Inception
        { userId: users[4].id, movieId: movies[6].id, score: 5 }, // Matrix
        { userId: users[4].id, movieId: movies[7].id, score: 4 }, // Interstellar
        { userId: users[4].id, movieId: movies[2].id, score: 4 }, // Dark Knight
    ];

    for (const rating of ratingsData) {
        await prisma.rating.upsert({
            where: {
                userId_movieId: {
                    userId: rating.userId,
                    movieId: rating.movieId,
                },
            },
            update: { score: rating.score },
            create: rating,
        });
    }

    console.log(`✅ Created ${ratingsData.length} ratings`);
    console.log('🎉 Seeding complete!');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
