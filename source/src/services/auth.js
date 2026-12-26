// Local accounts for this browser only. Passwords are stored as salted PBKDF2 hashes.
const hex = (buffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hash(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100_000 }, key, 256));
}

const publicUser = ({ id, name, email }) => ({ id, name, email });

export function authService(repo) {
  const start = async (user) => {
    await repo.put('session', { id: 'current', userId: user.id });
    return publicUser(user);
  };
  const findByEmail = async (email) => (await repo.all('users')).find((u) => u.email === email);

  return {
    async register(name, email, password) {
      email = email.trim().toLowerCase();
      if (!name.trim() || !email) throw new Error('Please fill all fields');
      if (password.length < 6) throw new Error('Password must be 6+ characters');
      if (await findByEmail(email)) throw new Error('Email already registered');
      const salt = crypto.randomUUID();
      return start(await repo.put('users', { id: crypto.randomUUID(), name: name.trim(), email, salt, hash: await hash(password, salt) }));
    },
    async login(email, password) {
      const user = await findByEmail(email.trim().toLowerCase());
      if (!user || user.hash !== await hash(password, user.salt)) throw new Error('Invalid credentials');
      return start(user);
    },
    async current() {
      const session = await repo.get('session', 'current');
      const user = session && await repo.get('users', session.userId);
      return user ? publicUser(user) : null;
    },
    logout: () => repo.remove('session', 'current'),
  };
}
