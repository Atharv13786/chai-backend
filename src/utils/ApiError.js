class ApiError extends Error {
    constructor(
        statusCode,
        message= "Something went wrong",
        errors = [],
        stack = ""
    ){
        super(message)
        this.statusCode = statusCode
        this.data = null
        this.message = message
        this.success = false;
        this.errors = errors

        if (stack) {
            this.stack = stack
        } else{
            Error.captureStackTrace(this, this.constructor)
        }

    }
}

export {ApiError}
// • class ApiError extends Error {
//     Creates a custom ApiError class that inherits all properties and behaviors of Node.js's native Error class.
//     • constructor(statusCode, message = "Something went wrong", errors = [], stack = "") {
//     Runs whenever you call new ApiError(400, "Email is required"). It takes the HTTP status code, a fallback error message, an optional array of multiple errors (like form validation errors), and an optional stack trace.
//     • super(message)
//     Calls the parent Error class constructor and passes message to overwrite the default error message.
//     • this.statusCode = statusCode
//     Stores the HTTP status code (e.g., 400, 401, 404, 500) on the error object.
//     • this.data = null
//     Sets data to null by convention because failed API requests shouldn't return payload data.
//     • this.message = message
//     Explicitly attaches the error message to the instance.
//     • this.success = false;
//     Hardcodes success to false so the frontend immediately knows the API call failed.
//     • this.errors = errors
//     Attaches the array of detailed errors (if any were passed).
//     • if (stack) { this.stack = stack } else { Error.captureStackTrace(this, this.constructor) }
//     If a custom error stack trace was provided, it uses it; otherwise, Error.captureStackTrace automatically records the exact file and line number where the error happened for debugging.
//     • export {ApiError}
//     Exports ApiError as a named export so you can throw new ApiError(404, "User not found") inside your controllers.
    