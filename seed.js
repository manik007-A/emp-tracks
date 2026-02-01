const users = [
    { email: 'admin@corp.com', password: 'adminpassword', role: 'ADMIN' },
    { email: 'emp@corp.com', password: 'emppassword', role: 'EMPLOYEE' }
];

const register = async () => {
    for (const user of users) {
        try {
            const res = await fetch('http://localhost:3000/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(user)
            });
            if (res.status === 201) console.log(`Registered ${user.email}`);
            else if (res.status === 409) console.log(`${user.email} already exists`);
            else console.log(`Failed to register ${user.email}: ${res.statusText}`);
        } catch (e) {
            console.log(`Failed to register ${user.email}: ${e.message}`);
        }
    }
};

const loop = async () => {
    let connected = false;
    while (!connected) {
        try {
            await fetch('http://localhost:3000/health');
            connected = true;
            console.log('Server is up. Seeding...');
            await register();
            process.exit(0);
        } catch (e) {
            console.log('Waiting for server...');
            await new Promise(r => setTimeout(r, 2000));
        }
    }
};

loop();
