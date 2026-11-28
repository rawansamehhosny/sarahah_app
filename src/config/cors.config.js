import envConfig from './env.config.js';

const baseOptions = {
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], // PATCH is used by the profile routes
    allowedHeaders: ['Content-Type', 'Authorization', 'x-refresh-token', 'refresh-token'] // Allowed headers
};

// Delegate form so we can see the request: same-origin calls (e.g. Swagger UI served by this API)
// are always allowed, other browser origins must be whitelisted in ALLOWED_ORIGINS.
export const corsOptions = (req, callback) => {
    const origin = req.header('Origin');
    const selfOrigin = `${req.protocol}://${req.get('host')}`;

    if (!origin || origin === selfOrigin || envConfig.cors.includes('*') || envConfig.cors.includes(origin)) {
        return callback(null, { ...baseOptions, origin: true });
    }
    return callback(new Error('Not allowed by CORS'));
};
