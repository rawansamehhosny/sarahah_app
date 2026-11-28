import envConfig from '../config/env.config.js';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import fs from 'fs';

//Symmetric encryption

export const encryptData = (plainText) => {
    const iv = crypto.randomBytes(envConfig.encryption.iv);
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(envConfig.encryption.secret_key, 'hex'), iv);
    let encrypted = cipher.update(plainText, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + ':' + encrypted;
}

export const decryptData = (encryptedText) => {
    const [ivHex, encrypted] = encryptedText.split(':');
    const iv= Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(envConfig.encryption.secret_key, 'hex'), iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
}

//Password hashing
export const hashPassword = async (password) => {
    return await bcrypt.hash(password, envConfig.encryption.saltRounds);
}

export const comparePassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
}

//Asymmetric encryption
// Keys are loaded lazily (env var first, then ./keys/*.pem) so the app can boot on hosts where the
// .pem files are not deployed — they are gitignored and only needed when these functions are called.
const loadKey = (envName, filePath) => process.env[envName]?.replace(/\\n/g, '\n') || fs.readFileSync(filePath, 'utf8');

// Asymmetric publickey functions
export const encryptWithPublicKey = (plainText) => {
    const encrypted = crypto.publicEncrypt({
        key: loadKey('RSA_PUBLIC_KEY', './keys/public.pem'),
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256'
    }, Buffer.from(plainText, 'utf8'));
return encrypted.toString('hex');
}

// Decryption with private key
export const decryptWithPrivateKey = (encryptedText) => {
    const decrypted = crypto.privateDecrypt(
        {
        key: loadKey('RSA_PRIVATE_KEY', './keys/private.pem'),
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256'
        },Buffer.from(encryptedText, 'hex'));
    return decrypted.toString('utf8');
}

