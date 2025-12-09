"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLogMiddleware = void 0;
const morgan_1 = __importDefault(require("morgan"));
const common_1 = require("@nestjs/common");
const requestLogMiddleware = () => {
    const logger = new common_1.Logger('Request');
    return (0, morgan_1.default)((tokens, req, res) => {
        if (process.env.NODE_ENV === 'production') {
            return JSON.stringify({
                'remote-address': tokens['remote-addr'](req, res),
                'remote-user': '',
                'time': tokens['date'](req, res, 'iso'),
                'method': tokens['method'](req, res),
                'url': tokens['url'](req, res),
                'http-version': tokens['http-version'](req, res),
                'status-code': tokens['status'](req, res),
                'content-length': tokens['res'](req, res, 'content-length'),
                'referrer': tokens['referrer'](req, res),
                'user-agent': tokens['user-agent'](req, res),
                'response-time': tokens['response-time'](req, res),
            });
        }
        else {
            return [
                tokens['date'](req, res, 'iso'),
                tokens['status'](req, res),
                tokens['method'](req, res),
                tokens['url'](req, res),
                tokens['res'](req, res, 'content-length'),
                tokens['response-time'](req, res)
            ].join(' ');
        }
    }, {
        stream: {
            write: (message) => logger.log(message.replace('\n', '')),
        },
    });
};
exports.requestLogMiddleware = requestLogMiddleware;
//# sourceMappingURL=requestLog.middleware.js.map