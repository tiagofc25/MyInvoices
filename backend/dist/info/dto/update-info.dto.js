"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateInfoDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_info_dto_1 = require("./create-info.dto");
class UpdateInfoDto extends (0, swagger_1.PartialType)(create_info_dto_1.CreateInfoDto) {
}
exports.UpdateInfoDto = UpdateInfoDto;
//# sourceMappingURL=update-info.dto.js.map