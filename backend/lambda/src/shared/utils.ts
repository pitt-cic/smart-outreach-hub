import {isValidPhoneNumber, parsePhoneNumberFromString} from 'libphonenumber-js';
import {RESPONSE_HEADERS} from './constants';
import {LambdaHandlerResult} from './types';

export function formatPhoneNumber(phoneNumber: string): string {
    try {
        const parsed = parsePhoneNumberFromString(phoneNumber, 'US');
        if (parsed && parsed.isValid()) {
            return parsed.formatNational();
        }
        return phoneNumber;
    } catch (error) {
        return phoneNumber;
    }
}

export function validatePhoneNumber(phoneNumber: string): boolean {
    return isValidPhoneNumber(phoneNumber, 'US');
}

export function normalizePhoneNumber(phoneNumber: string): string {
    try {
        const parsed = parsePhoneNumberFromString(phoneNumber, 'US');
        if (parsed && parsed.isValid()) {
            return parsed.format('E.164');
        }
        return phoneNumber;
    } catch (error) {
        return phoneNumber;
    }
}

/**
 * Mask a phone number for privacy, showing only the last 4 digits.
 * @param phoneNumber The phone number
 * @returns Masked phone number; if less than 4 digits, returns original number
 */
export function maskPhoneNumber(phoneNumber: string): string {
    if (phoneNumber.length >= 4) {
        return `***-***-${phoneNumber.slice(-4)}`;
    }
    return phoneNumber;
}

export function maskPhoneNumberForDisplay(phoneNumber: string): string | null {
    if (process.env.MASK_PHONE_NUMBERS !== 'true') {
        return null;
    }

    const strategy = process.env.MASK_STRATEGY || 'aggressive';

    if (strategy === 'standard') {
        const digits = phoneNumber.replace(/\D/g, '');
        const last4 = digits.slice(-4);
        return `xxx-xxx-${last4}`;
    }

    return 'xxx-xxx-xxxx';
}

export function truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
        return text;
    }
    return text.slice(0, maxLength) + '...';
}

export function generateId(prefix: string = ''): string {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substr(2, 9);
    return prefix ? `${prefix}_${timestamp}_${randomStr}` : `${timestamp}_${randomStr}`;
}

// Lambda response helpers
export function createSuccessResponse(data: any, statusCode: number = 200, excludeHeaders?: boolean): LambdaHandlerResult {
    const response: LambdaHandlerResult = {
        statusCode,
        body: JSON.stringify({success: true, data})
    };

    if (excludeHeaders) {
        return response;
    }

    response.headers = RESPONSE_HEADERS;
    
    return response;
}

export function createErrorResponse(message: string, statusCode: number = 500, details?: any, excludeHeaders?: boolean): LambdaHandlerResult {
    const response: LambdaHandlerResult = {
        statusCode,
        body: JSON.stringify({
            success: false,
            error: message,
            details: details || undefined
        })
    };

    if (excludeHeaders) {
        return response;
    }

    response.headers = RESPONSE_HEADERS;

    return response;
}

// Template processing utilities
export function hasPersonalizationPlaceholders(template: string): boolean {
    const placeholderRegex = /\{\{(first_name|last_name)\}\}/;
    return placeholderRegex.test(template);
}

export function personalizeMessage(template: string, firstName: string, lastName: string): string {
    let result = template;
    result = result.replace(/\{\{first_name\}\}/g, firstName || 'Customer');
    result = result.replace(/\{\{last_name\}\}/g, lastName || 'Customer');
    return result;
}
