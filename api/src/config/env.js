if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL non è impostata. Copia .env.example in .env e compila i valori.');
  process.exit(1);
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET non è impostata o è troppo corta (minimo 32 caratteri). Vedi .env.example.');
  process.exit(1);
}

let porta = 3000;
if (process.env.PORT) {
  porta = Number(process.env.PORT);
}

let durataToken = '1h';
if (process.env.JWT_EXPIRES_IN) {
  durataToken = process.env.JWT_EXPIRES_IN;
}

export const config = {
  port: porta,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: durataToken,
};
