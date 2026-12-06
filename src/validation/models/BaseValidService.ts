import { ErrorModule } from "../../err/ErrorModule.js";

class BaseValidService {
    invalidText = (nameField: string) => `invalid ${nameField}`;

    isPositiveNumber(valueForValid: number, nameField: string) {
        if (valueForValid === undefined)
            return new ErrorModule(400, this.invalidText(nameField), {[nameField]: `${nameField} is undefined`});
        
        if (!Number.isFinite(valueForValid)) 
            return new ErrorModule(400, this.invalidText(nameField), {[nameField]: `${nameField} is NaN`});
        else if (!Number.isInteger(valueForValid)) 
            return new ErrorModule(400, this.invalidText(nameField), {[nameField]: `${valueForValid} is not a integer`});       
                
        if (valueForValid > 0)
            return true;
        else 
            return new ErrorModule(400, this.invalidText(nameField), {[nameField]: `${valueForValid} is negative value`});
    }

    isBolleanValue(valueForValid: string, nameField: string) {
        if (valueForValid === undefined)
            return new ErrorModule(400, this.invalidText(nameField), {[nameField]: `${nameField} is undefined`});
        
        if (typeof valueForValid !== "boolean") 
            return new ErrorModule(400, this.invalidText(nameField), {[nameField]: `${valueForValid} is not a boolean`});
        else
            return true;
    }

    parseBollean(valueStr: string) {
        let parsedValue;

        if (valueStr === "false") {
            parsedValue = false;
        } else if (valueStr === "true") {
            parsedValue = true;
        } else if (valueStr === undefined) {
            parsedValue = undefined;
        } else {
            return new ErrorModule(400, this.invalidText("field"), {"field": `${valueStr} is not a boolean`});
        }

        return parsedValue;
    }

    isTextValue(valueForValid: string, nameField: string, startLength: number, endLength: number) {
        if (valueForValid === undefined)
            return new ErrorModule(400, this.invalidText(nameField), {[nameField]: `${nameField} is undefined`});

        if (typeof valueForValid !== "string") 
            return new ErrorModule(400, this.invalidText(nameField), {[nameField]: `${nameField} in not a string`});

        const titleTrimed = valueForValid.trim();

        if (titleTrimed.length < startLength)
            return new ErrorModule(400, this.invalidText(nameField), {field: nameField, data: titleTrimed, cause: `lenght < ${startLength}`, min: startLength});
        else if (titleTrimed.length > endLength)
            return new ErrorModule(400, this.invalidText(nameField), {field: nameField, data: titleTrimed, cause: `lenght > ${endLength}`, max: endLength});
        else
            return true;
    }

    isValueFromWhiteList(valueForValid: string, nameField: string, whiteListArr: Array<string>) {
        if (valueForValid === undefined)
            return new ErrorModule(400, this.invalidText(nameField), {[nameField]: `${nameField} is undefined`});

        if (typeof valueForValid !== "string") 
            return new ErrorModule(400, this.invalidText(nameField), {[nameField]: `${nameField} is not a string`});
        else if (whiteListArr.some((val) => val === valueForValid)) 
            return true;
        else 
            return new ErrorModule(400, this.invalidText(nameField), {[nameField]: `${valueForValid} - incorrect ${nameField} element`});
    }
}

export default new BaseValidService();