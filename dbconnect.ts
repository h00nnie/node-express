import { createPool } from 'mysql2/promise';

export const conn = createPool({
    connectionLimit: 10,
    host: '202.28.34.203',
    user: 'tripbooking',
    password: 'tripbooking@csmsu',
    database: 'tripbooking'
});