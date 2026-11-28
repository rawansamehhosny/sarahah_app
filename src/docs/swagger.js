import swaggerUi from 'swagger-ui-express';
import helmet from 'helmet';

const bearer = [{ bearerAuth: [] }];
const json = (schema) => ({ 'application/json': { schema } });
const ok = (description = 'Success') => ({ description });

export const openApiSpec = {
    openapi: '3.0.3',
    info: {
        title: 'Sarahah App API',
        version: '1.0.0',
        description:
            'Anonymous messaging REST API built with Node.js, Express 5, MongoDB and Redis.\n\n' +
            '**Try it:** sign up → check your email for the OTP → verify → log in → click **Authorize** and paste the access token.\n\n' +
            'Note: the free hosting plan sleeps when idle, so the first request may take ~50 seconds.'
    },
    servers: [{ url: '/' }],
    tags: [
        { name: 'Auth', description: 'Sign up, OTP verification, login, tokens' },
        { name: 'Users', description: 'Profile management' },
        { name: 'Messages', description: 'Anonymous messages' }
    ],
    components: {
        securitySchemes: {
            bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
            refreshToken: { type: 'apiKey', in: 'header', name: 'x-refresh-token' }
        },
        schemas: {
            SignUp: {
                type: 'object',
                required: ['firstName', 'lastName', 'email', 'password', 'confirmPassword'],
                properties: {
                    firstName: { type: 'string', example: 'Rawan' },
                    lastName: { type: 'string', example: 'Sameh' },
                    email: { type: 'string', format: 'email', example: 'you@example.com' },
                    password: { type: 'string', example: 'Passw0rd!', description: '8+ chars with upper, lower, number and one of @$!%*?&' },
                    confirmPassword: { type: 'string', example: 'Passw0rd!' },
                    phone: { type: 'string', example: '01012345678', description: 'Optional — stored encrypted' },
                    gender: { type: 'string', example: 'female' }
                }
            },
            Login: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email: { type: 'string', format: 'email', example: 'you@example.com' },
                    password: { type: 'string', example: 'Passw0rd!' }
                }
            },
            Error: {
                type: 'object',
                properties: { success: { type: 'boolean', example: false }, message: { type: 'string' }, code: { type: 'string' } }
            }
        }
    },
    paths: {
        '/api/auth/signup': {
            post: {
                tags: ['Auth'], summary: 'Create an account and email a 6-digit OTP',
                requestBody: { required: true, content: json({ $ref: '#/components/schemas/SignUp' }) },
                responses: { 201: ok('User created, OTP email queued'), 400: ok('Validation error'), 409: ok('Email already exists') }
            }
        },
        '/api/auth/verify-otp': {
            post: {
                tags: ['Auth'], summary: 'Verify the email with the OTP (valid 5 minutes)',
                requestBody: { required: true, content: json({ type: 'object', required: ['otp'], properties: { otp: { type: 'string', example: '123456' } } }) },
                responses: { 200: ok('Email verified'), 400: ok('Invalid or expired OTP') }
            }
        },
        '/api/auth/resend-otp': {
            post: {
                tags: ['Auth'], summary: 'Send a new OTP',
                requestBody: { required: true, content: json({ type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } }) },
                responses: { 200: ok('OTP sent'), 404: ok('User not found') }
            }
        },
        '/api/auth/login': {
            post: {
                tags: ['Auth'], summary: 'Log in and get access + refresh tokens',
                requestBody: { required: true, content: json({ $ref: '#/components/schemas/Login' }) },
                responses: { 200: ok('Tokens returned'), 401: ok('Invalid credentials') }
            }
        },
        '/api/auth/refresh-token': {
            post: {
                tags: ['Auth'], summary: 'Get new tokens using the refresh token (x-refresh-token header)',
                security: [{ refreshToken: [] }],
                responses: { 200: ok('New tokens'), 401: ok('Invalid refresh token') }
            }
        },
        '/api/auth/gmail/register': {
            post: {
                tags: ['Auth'], summary: 'Sign up / log in with a Google ID token',
                requestBody: { required: true, content: json({ type: 'object', required: ['idToken'], properties: { idToken: { type: 'string' } } }) },
                responses: { 200: ok('Logged in with Google'), 401: ok('Invalid Google token') }
            }
        },
        '/api/auth/logout': {
            post: {
                tags: ['Auth'], summary: 'Log out — blacklists the tokens in Redis',
                security: [{ bearerAuth: [], refreshToken: [] }],
                responses: { 200: ok('Logged out'), 401: ok('Unauthorized') }
            }
        },
        '/api/users/profile': {
            get: { tags: ['Users'], summary: 'Get my profile', security: bearer, responses: { 200: ok(), 401: ok('Unauthorized') } }
        },
        '/api/users/profile-update': {
            patch: {
                tags: ['Users'], summary: 'Update my name or gender', security: bearer,
                requestBody: { content: json({ type: 'object', properties: { firstName: { type: 'string' }, lastName: { type: 'string' }, gender: { type: 'string' } } }) },
                responses: { 200: ok(), 401: ok('Unauthorized') }
            }
        },
        '/api/users/profile-update-avatar': {
            patch: {
                tags: ['Users'], summary: 'Upload a profile picture (max 5MB)', security: bearer,
                requestBody: { content: { 'multipart/form-data': { schema: { type: 'object', properties: { avatar: { type: 'string', format: 'binary' } } } } } },
                responses: { 200: ok(), 400: ok('Missing or invalid file') }
            }
        },
        '/api/users/delete-account': {
            delete: { tags: ['Users'], summary: 'Delete my account', security: bearer, responses: { 200: ok(), 401: ok('Unauthorized') } }
        },
        '/api/messages/send': {
            post: {
                tags: ['Messages'], summary: 'Send an anonymous message to a user (no login needed)',
                requestBody: { required: true, content: json({ type: 'object', required: ['receiverId', 'content'], properties: { receiverId: { type: 'string', description: 'The receiver user id' }, content: { type: 'string', example: 'You did a great job today!' } } }) },
                responses: { 201: ok('Message sent'), 400: ok('Missing fields') }
            }
        },
        '/api/messages/inbox': {
            get: { tags: ['Messages'], summary: 'Messages I received', security: bearer, responses: { 200: ok(), 401: ok('Unauthorized') } }
        },
        '/api/messages/all': {
            get: { tags: ['Messages'], summary: 'All messages (admin only)', security: bearer, responses: { 200: ok(), 403: ok('Admins only') } }
        }
    }
};

export const setupSwagger = (app) => {
    // Swagger UI needs inline scripts/styles, so the docs routes get their own relaxed CSP
    const docsCsp = helmet.contentSecurityPolicy({
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", 'data:']
        }
    });
    app.get('/docs.json', (req, res) => res.json(openApiSpec));
    app.use('/docs', docsCsp, swaggerUi.serve, swaggerUi.setup(openApiSpec, {
        customSiteTitle: 'Sarahah App API Docs',
        swaggerOptions: { persistAuthorization: true }
    }));
};
