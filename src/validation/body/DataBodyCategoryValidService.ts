import type { Request, Response, NextFunction } from "express";
import baseValidService from "../models/BaseValidService.js";
import { ErrorModule } from "../../err/ErrorModule.js";

class DataBodyCategoryValidService {
    private _fieldWhiteListPost = ["name"];
    private _fieldWhiteListPut = ["categoryId"];

    postInspector(req: Request, res: Response, next: NextFunction) {
        const keysArr = Object.keys(req.body);
        const unknownKeys = keysArr.filter((key) => !this._fieldWhiteListPost.includes(key));

        if (keysArr.length === 0) {
            return next(new ErrorModule(400, "body cannot be empty", Object.fromEntries(this._fieldWhiteListPost.map((val) => [val, "is absent"]))));
        }

        if (unknownKeys.length !== 0) {
            return next(new ErrorModule(400, "unknown fields", Object.fromEntries(unknownKeys.map((val) => ["field", val]))));
        }

        const validResult = baseValidService.isTextValue(req.body.name, "name", 3, 80);

        if (validResult instanceof ErrorModule) {
            return next(validResult);
        }

        return next();
    } 

    putInspector(req: Request, res: Response, next: NextFunction) {
        const keysArr = Object.keys(req.body);
        const unknownKeys = keysArr.filter((key) => !this._fieldWhiteListPut.includes(key));

        if (unknownKeys.length !== 0) {
            return next(new ErrorModule(400, "unknown fields", Object.fromEntries(unknownKeys.map((val) => ["field", val]))));
        }

        const validResult = baseValidService.isPositiveNumber(Number(req.body.categoryId), "categoryId");
        
        if (validResult instanceof ErrorModule) {
            if (req.body.categoryId === null) {
                return next();
            }

            return next(validResult);
        }

        return next();
    }
}

export default new DataBodyCategoryValidService();