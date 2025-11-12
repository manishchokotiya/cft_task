export const errorHandler = (err, req, res, next) => {
    console.error(err);
    const statusCode = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    // If the error contains validation details (e.g., zod), include them optionally
    const details = err.errors || undefined;
    res.status(statusCode).json({
        success: false,
        message,
        ...(details ? { details } : {}),
    });
};
