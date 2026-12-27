export interface JwtPayload {
    name?: string,
    email?: string,
    role?: string | string[],
    [key: string]: unknown
}