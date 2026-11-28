import RateLimit from 'express-rate-limit';
import { ipKeyGenerator } from "express-rate-limit";
import { RedisStore } from 'rate-limit-redis'; //  تصحيح الـ Import بالأقواس والكابيتال
import { redisClient } from "../config/redis.config.js";
import { TooManyRequestsError } from "../Utils/errors/exceptions.js";
import { getIPLocation } from "../Utils/iplocation.utils.js";

export const limiter = RateLimit({
    windowMs: 60 * 1000, // 1 minute window

    max: async (req) => {
        //  تعديل req.socket عشان الأمان وضمان عدم ضرب الأيرور
        const location = await getIPLocation(req.ip);


        switch (location?.country) {
            case 'EG':
                return 60; // Limit for Egypt
            case 'US':
                return 60; // Limit for USA
            default:
                return 60; // Default limit for other countries
        }
    },

    handler: (req, res, next) => {
        throw new TooManyRequestsError("Too many requests");
    },

    legacyHeaders: false,
    standardHeaders: true,
    skipSuccessfulRequests: false,

    keyGenerator: (req, res) => {
        const sanitizedIp = ipKeyGenerator(req.ip); // req.ip respects 'trust proxy'
        return `${sanitizedIp}_${req.method}_${req.path}`;
    },

    requestPropertyName: 'rate_limiter_data',

    store: new RedisStore({
        sendCommand: (...args) => redisClient.sendCommand(args),
        prefix: 'rate_limit:',
    }),
});