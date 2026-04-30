"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conn = void 0;
const promise_1 = require("mysql2/promise");
exports.conn = (0, promise_1.createPool)({
    connectionLimit: 10,
    host: '202.28.34.203',
    user: 'tripbooking',
    password: 'tripbooking@csmsu',
    database: 'tripbooking'
});
//# sourceMappingURL=dbconnect.js.map