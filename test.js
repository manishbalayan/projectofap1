const { createUserWithPost, prisma } = require('./src/index');

async function runTests() {
    console.log('--- Starting Verification ---\n');

    // Cleanup before tests
    await prisma.post.deleteMany();
    await prisma.user.deleteMany();

    // Test 1: Success Scenario
    console.log('1. Test Success Scenario');
    const result1 = await createUserWithPost({
        name: 'Alice',
        email: 'alice@example.com',
        title: 'First Post',
        content: 'Hello World'
    });
    console.log('Result:', result1);
    if (result1.success) {
        const user = await prisma.user.findUnique({ where: { email: 'alice@example.com' } });
        const post = await prisma.post.findUnique({ where: { title: 'First Post' } });
        console.log('User created:', !!user);
        console.log('Post created:', !!post);
    } else {
        console.log('FAILED: Expected success: true');
    }
    console.log('---------------------------');

    // Test 2: Failure - Duplicate Email
    console.log('2. Test Failure - Duplicate Email');
    const result2 = await createUserWithPost({
        name: 'Alice 2',
        email: 'alice@example.com', // Duplicate
        title: 'Second Post',
        content: 'Duplicate Email content'
    });
    console.log('Result:', result2);
    if (!result2.success) {
        console.log('PASSED: Correctly handled duplicate email.');
    } else {
        console.log('FAILED: Expected success: false');
    }
    console.log('---------------------------');

    // Test 3: Failure - Duplicate Title (Atomicity Check)
    console.log('3. Test Failure - Duplicate Title');
    // New user, but existing title
    const result3 = await createUserWithPost({
        name: 'Bob',
        email: 'bob@example.com',
        title: 'First Post', // Duplicate title
        content: 'Another content'
    });
    console.log('Result:', result3);
    if (!result3.success) {
        // Check if Bob was NOT created
        const bob = await prisma.user.findUnique({ where: { email: 'bob@example.com' } });
        console.log('Is Bob created?', !!bob);
        if (!bob) {
            console.log('PASSED: Atomicity ensured (User not created).');
        } else {
            console.log('FAILED: Atomicity violated (User created despite post failure).');
        }
    } else {
        console.log('FAILED: Expected success: false');
    }
    console.log('---------------------------');

    // Test 4: Missing Fields
    console.log('4. Test Failure - Missing Fields');
    const result4 = await createUserWithPost({
        name: 'Charlie',
        // email missing
        title: 'Third Post',
        content: 'Content'
    });
    console.log('Result:', result4);
    if (!result4.success) {
        console.log('PASSED: Correctly handled missing fields.');
    } else {
        console.log('FAILED: Expected success: false');
    }
    console.log('---------------------------');

    await prisma.$disconnect();
}

runTests().catch(console.error);
