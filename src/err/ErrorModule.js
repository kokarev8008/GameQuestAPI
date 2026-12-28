export class ErrorModule extends Error {
    constructor(status, message, details) {
        super(message);
        this.status = status;
        this.details = details;
    }
    
    static errCodesText = {
        validErrorText: "VALIDATION_ERROR",
        invalidQuestIdText: "INVALID_QUEST_ID",
        questNotFoundText: "QUEST_NOT_FOUND",
        routeNotFoundText: "ROUTE_NOT_FOUND",
        categoryNotFoundText: "CATEGORY_NOT_FOUND",
        internalErrorText: "INTERNAL_ERROR",
        categoryAlreadyExistsText: "CATEGORY_ALREADY_EXISTS",
    }

    getErrorContract(code, message = this.message, details = this.details) {
        return { error: {
            code: code,
            message: message,
            details: details,
        }}; 
    }
    //TODO - для лучше видимости реализуй через switch case 
    static errorHandlerMidlleware(error, req, res, next) {
        if (error instanceof ErrorModule) {
            if (error.status === 400) {
                if (error.details.id !== undefined && Object.entries(error.details).length === 1) {
                    return res.status(400).send(error.getErrorContract(ErrorModule.errCodesText.invalidQuestIdText));
                } else {
                    return res.status(400).send(error.getErrorContract(ErrorModule.errCodesText.validErrorText));
                }
            } else if (error.status === 404) {
                if (error.details.id !== undefined || error.details.questId !== undefined) {
                    return res.status(404).send(error.getErrorContract(ErrorModule.errCodesText.questNotFoundText));
                } else if (error.details.categoryId !== undefined) {
                    return res.status(404).send(error.getErrorContract(ErrorModule.errCodesText.categoryNotFoundText));
                } else {
                    return res.status(404).send(error.getErrorContract("NOT_FOUND"));
                }
            } else if (error.status === 409) {
                return res.status(409).send(error.getErrorContract(ErrorModule.errCodesText.categoryAlreadyExistsText));
            } else if (error.status === 500) {
                console.error(error.stack);
                return res.status(500).send(error.getErrorContract(ErrorModule.errCodesText.internalErrorText));
            }
        }
        
        const err = new ErrorModule(500, "Unexpected error", null);
        console.error(error);
        return res.status(500).send(err.getErrorContract(ErrorModule.errCodesText.internalErrorText));
    }

    static errorRouteNotFoundMiddleware(req, res, next) {
        const err = new ErrorModule(404, "Route is not found", { route: req.path });

        return res.status(404).json(err.getErrorContract(ErrorModule.errCodesText.routeNotFoundText)); 
    }
}
